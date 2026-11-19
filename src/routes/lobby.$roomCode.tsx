import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { type PlayerColorId, playerColorClassName } from "@/components/custom/color-picker";
import ConnectionLostToast from "@/components/custom/connection-lost-toast";
import FinalRankingScreen from "@/components/custom/final-ranking-screen";
import FormErrorBanner from "@/components/custom/form-error-banner";
import HostChangedDialog from "@/components/custom/host-changed-dialog";
import LobbyGameModePanel from "@/components/custom/lobby-game-mode-panel";
import LobbyGameModeSummary from "@/components/custom/lobby-game-mode-summary";
import LobbyInvitePanel from "@/components/custom/lobby-invite-panel";
import LobbyPlayersPanel, { type LobbyPlayer } from "@/components/custom/lobby-players-panel";
import LobbySoundPackPanel from "@/components/custom/lobby-sound-pack-panel";
import LobbySoundPackSummary from "@/components/custom/lobby-sound-pack-summary";
import PageLayout from "@/components/custom/pagelayout";
import RoundIntermissionScreen from "@/components/custom/round-intermission-screen";
import RoundListeningScreen from "@/components/custom/round-listening-screen";
import RoundLoadingScreen from "@/components/custom/round-loading-screen";
import RoundRevealScreen from "@/components/custom/round-reveal-screen";
import RoundTakeScreen from "@/components/custom/round-take-screen";
import type { ScorePlayer } from "@/components/custom/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { useCountdown } from "@/hooks/use-countdown";
import { useDeadlineDuration } from "@/hooks/use-deadline-duration";
import { preloadReferencePitch } from "@/hooks/use-reference-pitch";
import { useRoundPlayback } from "@/hooks/use-round-playback";
import { useSoundPreload } from "@/hooks/use-sound-preload";
import { type ConnectionStatus, useWebSocket } from "@/hooks/useWebSocket";
import { TakeUploadError, uploadTake } from "@/lib/api/takes";
import { apiUrl } from "@/lib/api/url";
import { sharedAudioContext } from "@/lib/audio-context";
import { toFinalRanking } from "@/lib/final-ranking";
import { imitationSubmittedMessage } from "@/lib/imitation-features";
import {
    countBlockingPlayers,
    getPlayerBadge,
    playerConnectionToastTitle,
} from "@/lib/lobby-player";
import { getStoredReady, setStoredReady } from "@/lib/lobby-ready";
import { clearLobbySession, getLobbySession, markTokenConsumed } from "@/lib/lobby-session";
import { paths } from "@/lib/paths";
import { DEFAULT_ROUNDS } from "@/lib/rounds";
import { EMPTY_STANDINGS, type ScoreBoardRow, type Standings, scoreBoard } from "@/lib/score-board";
import { errorReporter } from "@/lib/sentry";
import type { TakeAudio } from "@/lib/take-recorder";
import { type PendingTakeUpload, trackTakeUpload, waitForTakeUpload } from "@/lib/take-upload";
import { cn } from "@/lib/utils";
import type {
    ClientMessage,
    ErrorCode,
    PhaseChange,
    ReadyProgress,
    RoomPlayer,
    ServerMessage,
    SoundFeatures,
} from "@/lib/ws/protocol";

type RoomState = {
    hostId: string;
    players: RoomPlayer[];
};

type ConnectionInfo = {
    status: ConnectionStatus;
    retryInMs: number | null;
    retryNow: () => void;
    send: (message: ClientMessage) => boolean;
    serverNow: () => number;
};

const INITIAL_CONNECTION: ConnectionInfo = {
    status: "connecting",
    retryInMs: null,
    retryNow: () => {},
    send: () => false,
    serverNow: () => Date.now(),
};

const START_ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
    NOT_HOST: "Seul l'hôte peut lancer la partie.",
    GAME_ALREADY_STARTED: "La partie est déjà lancée.",
    PLAYERS_NOT_READY: "Tous les joueurs ne sont pas encore prêts.",
    INTERNAL_ERROR: "Le serveur n'a pas pu lancer la partie. Réessaie dans un instant.",
};

function startErrorMessage(code: ErrorCode, message: string): string | undefined {
    if (code === "NOT_ENOUGH_SOUNDS")
        return `${message.replace(/\.$/, "")}. Réduis le nombre de manches.`;
    return START_ERROR_MESSAGES[code];
}

const REPLAY_ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
    NOT_HOST: "Seul l'hôte peut relancer une partie.",
    INVALID_PHASE: "La partie n'est plus terminée.",
    INTERNAL_ERROR: "Le serveur n'a pas pu relancer la partie. Réessaie dans un instant.",
};

const SUBMISSION_ERROR_CODES: ErrorCode[] = ["ROUND_NOT_FOUND", "INVALID_PHASE", "PLAYER_SKIPPED"];

function roundResultBadge({ roundScore, awaitingReveal }: ScoreBoardRow) {
    if (roundScore !== null) {
        return <Badge className="bg-chart-4">+{Math.round(roundScore)}</Badge>;
    }
    if (awaitingReveal) return <Badge className="bg-secondary-background">À venir</Badge>;
    return <Badge className="bg-secondary-background text-muted-foreground">Pas de prise</Badge>;
}

type HostChangeNotice = {
    previousHostNickname: string;
    newHostNickname: string;
    newHostColor: PlayerColorId;
};

const PLAYER_CONNECTION_TOAST_MS = 4000;

const FALLBACK_IMITATING_SECONDS = 15;

const SHOW_REFERENCE_PITCH = true;

const imitatingRoundId = (game: PhaseChange | null) =>
    game?.phase === "imitating" ? game.round?.id : undefined;

const WAIT_INDICATOR_BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:3000/ws";

export const Route = createFileRoute("/lobby/$roomCode")({
    component: LobbyPage,
});

function LobbyPage() {
    const { roomCode } = Route.useParams();
    const [session] = useState(() => getLobbySession(roomCode));
    const { pseudo, color, token, sessionToken, playerId, hostId } = session ?? {};
    const navigate = useNavigate();
    const { add: addToast } = useToastManager();
    const you = playerId ?? "you";
    const [ready, setReady] = useState(() => getStoredReady(roomCode, you));
    const [roomState, setRoomState] = useState<RoomState | null>(null);
    const [connection, setConnection] = useState<ConnectionInfo>(INITIAL_CONNECTION);
    const [hostChangeNotice, setHostChangeNotice] = useState<HostChangeNotice | null>(null);
    const [game, setGame] = useState<PhaseChange | null>(null);
    const [standings, setStandings] = useState<Standings>(EMPTY_STANDINGS);
    const [replaying, setReplaying] = useState(false);
    const [replayError, setReplayError] = useState<string | null>(null);
    const [readyProgress, setReadyProgress] = useState<ReadyProgress | null>(null);
    const [starting, setStarting] = useState(false);
    const [startError, setStartError] = useState<string | null>(null);
    const [rounds, setRounds] = useState(DEFAULT_ROUNDS);
    const loadingRound = game?.phase === "loading" ? game.round : null;
    const skippedFromRound =
        (game?.phase === "listening" || game?.phase === "imitating") &&
        (game.round?.skippedIds.includes(you) ?? false);
    const listeningRound = game?.phase === "listening" && !skippedFromRound ? game.round : null;
    const playback = useRoundPlayback(listeningRound, connection.serverNow);
    const isIntermissionPhase =
        game !== null && !["lobby", "loading", "listening", "imitating"].includes(game.phase);
    const intermissionSecondsLeft = useCountdown(
        isIntermissionPhase || skippedFromRound ? (game?.deadline ?? null) : null,
        connection.serverNow,
    );
    const roundProgress =
        readyProgress && readyProgress.roundId === game?.round?.id ? readyProgress : null;
    const preload = useSoundPreload(loadingRound);
    const roundPreload =
        preload.roundId === game?.round?.id
            ? preload
            : { ...preload, status: "loading" as const, slow: false };
    const previousRoomStateRef = useRef<RoomState | null>(null);
    const roomStateRef = useRef<RoomState | null>(null);
    const gameRef = useRef<PhaseChange | null>(null);
    const submittedRoundRef = useRef<string | null>(null);
    const takeUploadRef = useRef<PendingTakeUpload | null>(null);
    const nickname = pseudo ?? "Toi";
    const playerColor = color ?? "chart-1";

    useEffect(() => {
        const previous = previousRoomStateRef.current;
        previousRoomStateRef.current = roomState;
        if (!previous || !roomState || previous.hostId === roomState.hostId) return;
        const previousHost = previous.players.find((player) => player.id === previous.hostId);
        const newHost = roomState.players.find((player) => player.id === roomState.hostId);
        if (!previousHost || !newHost) return;
        setHostChangeNotice({
            previousHostNickname: previousHost.nickname,
            newHostNickname: newHost.nickname,
            newHostColor: newHost.color,
        });
    }, [roomState]);

    const { status: connectionStatus, send, serverNow } = connection;
    useEffect(() => {
        if (preload.status !== "loaded" || !preload.roundId || connectionStatus !== "open") return;
        if (loadingRound?.id !== preload.roundId) return;
        send({ type: "ready", payload: { roundId: preload.roundId } });
    }, [preload.status, preload.roundId, loadingRound?.id, connectionStatus, send]);

    const listeningSoundId = listeningRound?.soundId ?? null;
    const listeningSoundUrl = listeningRound?.soundUrl ?? null;
    useEffect(() => {
        if (!SHOW_REFERENCE_PITCH || playback.status !== "playing") return;
        if (listeningSoundId && listeningSoundUrl) {
            preloadReferencePitch(listeningSoundId, listeningSoundUrl);
        }
    }, [playback.status, listeningSoundId, listeningSoundUrl]);

    useEffect(() => {
        if (connectionStatus !== "open") {
            setStarting(false);
            setReplaying(false);
        }
    }, [connectionStatus]);

    const uploadTakeAudio = useCallback(
        (audio: TakeAudio) => {
            const roundId = imitatingRoundId(gameRef.current);
            if (!roundId || !sessionToken) return;
            const upload = uploadTake({ code: roomCode, roundId, sessionToken, audio }).catch(
                (error: unknown) => {
                    errorReporter.warn("Take audio not uploaded", {
                        roundId,
                        code: error instanceof TakeUploadError ? error.code : "UNKNOWN",
                    });
                },
            );
            takeUploadRef.current = trackTakeUpload(roundId, upload);
        },
        [roomCode, sessionToken],
    );

    const submitImitation = useCallback(
        async (features: SoundFeatures) => {
            const roundId = imitatingRoundId(gameRef.current);
            if (!roundId) return;
            await waitForTakeUpload(
                takeUploadRef.current,
                roundId,
                gameRef.current?.deadline ?? null,
                serverNow,
            );
            if (imitatingRoundId(gameRef.current) !== roundId) {
                errorReporter.warn("Imitation not sent: phase over", { roundId });
                return;
            }
            if (!send(imitationSubmittedMessage(roundId, features))) {
                errorReporter.warn("Imitation not sent: connection closed", { roundId });
                return;
            }
            submittedRoundRef.current = roundId;
        },
        [send, serverNow],
    );

    const applyRoomState = useCallback((next: RoomState) => {
        roomStateRef.current = next;
        setRoomState(next);
    }, []);

    const handleServerMessage = useCallback(
        (message: ServerMessage) => {
            const resetForNextGame = () => {
                setReplaying(false);
                setReplayError(null);
                setStartError(null);
                setStandings(EMPTY_STANDINGS);
                setReady(false);
                setStoredReady(roomCode, you, false);
            };
            switch (message.type) {
                case "players_updated":
                    applyRoomState(message.payload);
                    break;
                case "player_disconnected":
                case "player_reconnected": {
                    const title = playerConnectionToastTitle(
                        message.type,
                        message.payload.playerId,
                        roomStateRef.current?.players ?? [],
                        playerId,
                    );
                    if (title) addToast({ title, timeout: PLAYER_CONNECTION_TOAST_MS });
                    break;
                }
                case "phase_changed": {
                    const previousPhase = gameRef.current?.phase;
                    gameRef.current = message.payload;
                    if (message.payload.phase === "loading" || message.payload.phase === "lobby") {
                        submittedRoundRef.current = null;
                        takeUploadRef.current = null;
                    }
                    setGame(message.payload);
                    setStarting(false);
                    if (previousPhase === "finished" && message.payload.phase === "lobby") {
                        resetForNextGame();
                    }
                    break;
                }
                case "leaderboard": {
                    const current = gameRef.current;
                    const includesRound =
                        current?.phase === "results" || current?.phase === "finished";
                    setStandings({
                        roundId: includesRound ? (current.round?.id ?? null) : null,
                        entries: message.payload.entries,
                    });
                    break;
                }
                case "ready_progress":
                    setReadyProgress(message.payload);
                    break;
                case "welcome":
                    markTokenConsumed(roomCode);
                    // Le back n'envoie pas phase_changed à la reconnexion en lobby : un play_again
                    // reçu pendant la coupure ne serait jamais vu.
                    if (gameRef.current?.phase === "finished") {
                        gameRef.current = null;
                        setGame(null);
                        resetForNextGame();
                    }
                    break;
                case "error": {
                    if (message.payload.code === "INVALID_SESSION") {
                        clearLobbySession(roomCode);
                        addToast({ title: "La partie n'est plus disponible" });
                        navigate({ to: "/" });
                        break;
                    }
                    const submittedRoundId = submittedRoundRef.current;
                    if (submittedRoundId && SUBMISSION_ERROR_CODES.includes(message.payload.code)) {
                        submittedRoundRef.current = null;
                        errorReporter.warn("Imitation refused", {
                            roundId: submittedRoundId,
                            code: message.payload.code,
                        });
                        break;
                    }
                    if (gameRef.current?.phase === "finished") {
                        const replayError = REPLAY_ERROR_MESSAGES[message.payload.code];
                        if (replayError) {
                            setReplaying(false);
                            setReplayError(replayError);
                        }
                        break;
                    }
                    const description = startErrorMessage(
                        message.payload.code,
                        message.payload.message,
                    );
                    setStarting(false);
                    if (description) setStartError(description);
                    break;
                }
            }
        },
        [playerId, roomCode, you, addToast, navigate, applyRoomState],
    );

    const startGame = () => {
        setStartError(null);
        sharedAudioContext()
            .resume()
            .catch(() => undefined);
        if (send({ type: "start_game", payload: { rounds } })) {
            setStarting(true);
            return;
        }
        setStartError("La connexion au serveur est coupée. Réessaie une fois reconnecté.");
    };

    const playAgain = () => {
        setReplayError(null);
        if (send({ type: "play_again" })) {
            setReplaying(true);
            return;
        }
        setReplayError("La connexion au serveur est coupée. Réessaie une fois reconnecté.");
    };

    const currentHostId = roomState?.hostId ?? hostId;
    const isHost = !currentHostId || !playerId || currentHostId === playerId;
    const otherPlayersCount = roomState ? roomState.players.length - 1 : 0;
    const notReadyCount = roomState ? countBlockingPlayers(roomState.players, roomState.hostId) : 0;

    const toggleReady = () => {
        sharedAudioContext()
            .resume()
            .catch(() => undefined);
        setReady((value) => {
            const next = !value;
            setStoredReady(roomCode, you, next);
            return next;
        });
    };
    const inviteLink = `${window.location.origin}${paths.joinRoom}?code=${roomCode}`;

    const showRoundResults = game?.phase === "reveal" || game?.phase === "results";
    const scorePlayers: ScorePlayer[] = roomState
        ? scoreBoard(roomState.players, standings, game?.round ?? null, playerId).map((row) => ({
              name: row.isSelf ? `${row.nickname} (toi)` : row.nickname,
              score: Math.round(row.total),
              color: playerColorClassName(row.color),
              highlighted: row.isSelf,
              badge: showRoundResults ? roundResultBadge(row) : undefined,
          }))
        : [
              {
                  name: `${nickname} (toi)`,
                  score: 0,
                  color: playerColorClassName(playerColor),
                  highlighted: true,
              },
          ];
    const nicknameOf = (id: string) =>
        roomState?.players.find((player) => player.id === id)?.nickname ?? "Un joueur";
    const revealRound = game?.phase === "reveal" ? (game.round ?? null) : null;
    const nextRevealedId =
        revealRound?.revealOrder[
            revealRound.revealOrder.indexOf(revealRound.revealedPlayerId ?? "") + 1
        ];
    const imitatingDeadline = game?.phase === "imitating" ? (game.deadline ?? null) : null;
    const imitatingDeadlineSeconds = useDeadlineDuration(
        imitatingDeadline,
        connection.serverNow,
        FALLBACK_IMITATING_SECONDS,
    );
    const roundSoundSeconds =
        playback.roundId === game?.round?.id && playback.duration > 0
            ? Math.ceil(playback.duration)
            : null;
    const imitatingMaxSeconds =
        roundSoundSeconds === null
            ? imitatingDeadlineSeconds
            : Math.min(roundSoundSeconds, imitatingDeadlineSeconds);

    const players: LobbyPlayer[] = roomState
        ? roomState.players.map((player) => {
              const isSelf = player.id === you;
              const isPlayerHost = player.id === roomState.hostId;
              return {
                  id: player.id,
                  nickname: player.nickname,
                  color: player.color,
                  subline: isPlayerHost ? (isSelf ? "Toi · hôte" : "Hôte") : isSelf ? "Toi" : "",
                  badge: getPlayerBadge({
                      connected: player.connected,
                      isHost: isPlayerHost,
                      isSelf,
                      isReady: isSelf ? ready : player.lobbyReady,
                  }),
              };
          })
        : isHost
          ? [
                {
                    id: you,
                    nickname,
                    color: playerColor,
                    subline: "Toi · hôte",
                    badge: {
                        label: "Hôte",
                        className: "bg-chart-2 text-main-foreground",
                    },
                },
            ]
          : [
                {
                    id: currentHostId ?? "host",
                    nickname: "L'hôte",
                    color: "chart-1",
                    subline: "Hôte",
                    badge: {
                        label: "Hôte",
                        className: "bg-chart-2 text-main-foreground",
                    },
                },
                {
                    id: you,
                    nickname,
                    color: playerColor,
                    subline: "Toi",
                    badge: ready
                        ? {
                              label: "Prêt·e",
                              className: "bg-chart-4 text-main-foreground",
                          }
                        : { label: "Toi", className: "bg-background text-foreground" },
                },
            ];

    return (
        <>
            {token && sessionToken && (
                <LobbyRealtimeSync
                    roomCode={roomCode}
                    token={token}
                    sessionToken={sessionToken}
                    tokenConsumed={session?.tokenConsumed ?? false}
                    ready={ready}
                    onMessage={handleServerMessage}
                    onConnectionChange={setConnection}
                />
            )}
            {connection.status === "reconnecting" && (
                <ConnectionLostToast
                    retryInMs={connection.retryInMs}
                    onRetry={connection.retryNow}
                />
            )}
            {hostChangeNotice && (
                <HostChangedDialog
                    previousHostNickname={hostChangeNotice.previousHostNickname}
                    newHostNickname={hostChangeNotice.newHostNickname}
                    newHostColor={hostChangeNotice.newHostColor}
                    onAcknowledge={() => setHostChangeNotice(null)}
                />
            )}
            {game && skippedFromRound ? (
                <RoundIntermissionScreen
                    roomCode={roomCode}
                    roundNumber={(game.round?.index ?? 0) + 1}
                    roundTotal={game.round?.total ?? 1}
                    players={scorePlayers}
                    secondsLeft={intermissionSecondsLeft}
                    message="Le son n'a pas chargé à temps : tu ne joues pas cette manche."
                />
            ) : game && game.phase === "listening" ? (
                <RoundListeningScreen
                    roomCode={roomCode}
                    roundNumber={(game.round?.index ?? 0) + 1}
                    roundTotal={game.round?.total ?? 1}
                    players={scorePlayers}
                    status={playback.status}
                    waveform={playback.peaks}
                    currentTime={playback.currentTime}
                    duration={playback.duration}
                />
            ) : game && game.phase === "imitating" ? (
                <RoundTakeScreen
                    roomCode={roomCode}
                    roundNumber={(game.round?.index ?? 0) + 1}
                    roundTotal={game.round?.total ?? 1}
                    maxSeconds={imitatingMaxSeconds}
                    deadline={imitatingDeadline}
                    serverNow={connection.serverNow}
                    players={scorePlayers}
                    sound={
                        game.round?.soundId && game.round.soundUrl
                            ? { id: game.round.soundId, url: game.round.soundUrl }
                            : null
                    }
                    showReferencePitch={SHOW_REFERENCE_PITCH}
                    onImitation={{ onAudio: uploadTakeAudio, onFeatures: submitImitation }}
                />
            ) : game && game.phase === "loading" ? (
                <RoundLoadingScreen
                    roundNumber={(game.round?.index ?? 0) + 1}
                    roundTotal={game.round?.total ?? 1}
                    status={roundPreload.status}
                    slow={roundPreload.slow}
                    readyCount={roundProgress?.ready ?? 0}
                    playerCount={roundProgress?.total ?? players.length}
                    onRetry={preload.retry}
                />
            ) : game && game.phase === "finished" ? (
                <FinalRankingScreen
                    players={toFinalRanking(standings.entries, roomState?.players ?? [], playerId)}
                    isHost={isHost}
                    replaying={replaying}
                    error={replayError}
                    onPlayAgain={playAgain}
                />
            ) : revealRound?.revealedPlayerId && revealRound.revealedScore ? (
                <RoundRevealScreen
                    key={`${revealRound.id}:${revealRound.revealedPlayerId}`}
                    roundNumber={revealRound.index + 1}
                    roundTotal={revealRound.total}
                    players={scorePlayers}
                    revealedNickname={nicknameOf(revealRound.revealedPlayerId)}
                    revealedIsSelf={revealRound.revealedPlayerId === playerId}
                    score={revealRound.revealedScore}
                    soundUrl={revealRound.soundUrl ? apiUrl(revealRound.soundUrl) : null}
                    takeUrl={revealRound.takeUrl ? apiUrl(revealRound.takeUrl) : null}
                    nextStep={
                        intermissionSecondsLeft === null
                            ? null
                            : {
                                  label: nextRevealedId ? nicknameOf(nextRevealedId) : "Résultats",
                                  secondsLeft: intermissionSecondsLeft,
                              }
                    }
                />
            ) : game && game.phase !== "lobby" ? (
                <RoundIntermissionScreen
                    roomCode={roomCode}
                    roundNumber={(game.round?.index ?? 0) + 1}
                    roundTotal={game.round?.total ?? 1}
                    players={scorePlayers}
                    secondsLeft={intermissionSecondsLeft}
                />
            ) : (
                <PageLayout
                    headerButtons={[
                        <Badge key="room-code" variant="neutral">
                            Salle {roomCode}
                        </Badge>,
                        <Button
                            key="leave"
                            variant="neutral"
                            size="sm"
                            nativeButton={false}
                            render={<Link to="/" />}
                        >
                            Quitter
                        </Button>,
                    ]}
                    className="flex w-full flex-1 flex-col gap-5 px-5 lg:flex-row lg:items-start lg:gap-7 lg:px-12"
                >
                    <LobbyPlayersPanel players={players} />

                    <div className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
                        {isHost ? (
                            <>
                                <LobbyGameModePanel
                                    rounds={rounds}
                                    onRoundsChange={setRounds}
                                    disabled={starting}
                                />
                                <LobbySoundPackPanel />
                            </>
                        ) : (
                            <>
                                <LobbyGameModeSummary hostLabel="l'hôte" />
                                <LobbySoundPackSummary />
                            </>
                        )}
                    </div>

                    <div className="flex w-full shrink-0 flex-col gap-5 lg:h-full lg:w-85">
                        <LobbyInvitePanel roomCode={roomCode} inviteLink={inviteLink} />
                        <div className="hidden lg:block lg:min-h-px lg:flex-1" />
                        {isHost ? (
                            <>
                                <p className="text-sm text-muted-foreground">
                                    {otherPlayersCount === 0
                                        ? "Aucun autre joueur pour l'instant. Il faut au moins 2 joueurs pour lancer."
                                        : notReadyCount > 0
                                          ? `${notReadyCount} joueur${notReadyCount > 1 ? "s" : ""} sur ${otherPlayersCount} pas encore prêt${notReadyCount > 1 ? "s" : ""}.`
                                          : `${otherPlayersCount} autre${otherPlayersCount > 1 ? "s" : ""} joueur${otherPlayersCount > 1 ? "s" : ""} dans la salle, tout le monde est prêt.`}
                                </p>
                                {startError && (
                                    <FormErrorBanner
                                        title="Impossible de lancer la partie"
                                        description={startError}
                                    />
                                )}
                                <Button
                                    type="button"
                                    size="lg"
                                    className="w-full text-base"
                                    disabled={
                                        otherPlayersCount === 0 || notReadyCount > 0 || starting
                                    }
                                    onClick={startGame}
                                >
                                    {starting ? "Lancement…" : "Lancer la partie"}
                                </Button>
                            </>
                        ) : (
                            <ReadyPanel ready={ready} onToggle={toggleReady} />
                        )}
                    </div>
                </PageLayout>
            )}
        </>
    );
}

type LobbyRealtimeSyncProps = {
    roomCode: string;
    token: string;
    sessionToken: string;
    tokenConsumed: boolean;
    ready: boolean;
    onMessage: (message: ServerMessage) => void;
    onConnectionChange: (connection: ConnectionInfo) => void;
};

function LobbyRealtimeSync({
    roomCode,
    token,
    sessionToken,
    tokenConsumed,
    ready,
    onMessage,
    onConnectionChange,
}: LobbyRealtimeSyncProps) {
    const { status, retryInMs, retryNow, send, serverNow } = useWebSocket(
        `${WS_URL}?token=${token}`,
        {
            onMessage,
            startWithReconnect: tokenConsumed,
            reconnect: {
                url: `${WS_URL}?rejoin`,
                handshake: {
                    type: "rejoin",
                    payload: { code: roomCode, sessionToken },
                },
            },
        },
    );

    useEffect(() => {
        onConnectionChange({ status, retryInMs, retryNow, send, serverNow });
    }, [status, retryInMs, retryNow, send, serverNow, onConnectionChange]);

    useEffect(() => {
        if (status === "open") send({ type: "lobby_ready", payload: { ready } });
    }, [status, ready, send]);

    return null;
}

type ReadyPanelProps = {
    ready: boolean;
    onToggle: () => void;
};

function ReadyPanel({ ready, onToggle }: ReadyPanelProps) {
    return (
        <>
            <div className="flex w-full items-center gap-2.5">
                <div className="flex items-center gap-1" aria-hidden="true">
                    {WAIT_INDICATOR_BAR_HEIGHTS.map((height, index) => (
                        <div
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                            key={index}
                            className="w-1.5 shrink-0 origin-center animate-sound-wave rounded-[3px] bg-main"
                            style={{ height, animationDelay: `${index * 0.12}s` }}
                        />
                    ))}
                </div>
                <p className="flex-1 text-sm text-muted-foreground">
                    En attente que l'hôte lance la partie…
                </p>
            </div>
            <Button
                type="button"
                size="lg"
                className={cn("w-full text-base", ready && "bg-chart-4 text-main-foreground")}
                onClick={onToggle}
            >
                {ready ? "Plus prêt·e" : "Je suis prêt·e"}
            </Button>
        </>
    );
}
