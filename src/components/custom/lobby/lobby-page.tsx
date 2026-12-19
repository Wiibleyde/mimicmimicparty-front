import CameraTile from "@/components/custom/voice/camera-tile";
import VoiceDock from "@/components/custom/voice/voice-dock";
import { useLobby } from "@/hooks/lobby/use-lobby";
import { CameraSlotContext } from "@/hooks/voice/camera-slot-context";
import { useVoiceCamera } from "@/hooks/voice/use-voice-camera";
import { useVoiceChat } from "@/hooks/voice/use-voice-chat";
import { VoiceOpenContext } from "@/hooks/voice/voice-open-context";
import { blockingPlayerNames } from "@/lib/lobby/player-status";
import { waitingRoomPlayers } from "@/lib/lobby/waiting-room";
import { playerColorClassName } from "@/lib/player-colors";
import ConnectionBanner from "./connection-banner";
import ConnectionLostToast from "./connection-lost-toast";
import HostChangedDialog from "./host-changed-dialog";
import LobbyRealtimeSync from "./lobby-realtime-sync";
import LobbyRoundView from "./lobby-round-view";
import { toScorePlayers } from "./lobby-score-players";
import LobbyWaitingRoom from "./lobby-waiting-room";

const DEFAULT_NICKNAME = "Toi";
const DEFAULT_COLOR = "chart-1";

type LobbyPageProps = {
    roomCode: string;
};

const LobbyPage = ({ roomCode }: LobbyPageProps) => {
    const lobby = useLobby(roomCode);
    const { session, selfId, connection, ready, room, game, actions, packs, mode, round } = lobby;
    const { roomState } = room;
    const voiceOpen = lobby.voice.open;
    const voice = useVoiceChat({
        roomCode,
        sessionToken: session?.sessionToken,
        available: voiceOpen !== null,
        open: voiceOpen === true,
    });
    const camera = useVoiceCamera({
        roomCode,
        connection: voice.connection,
        cameraPlayerId: lobby.voice.cameraPlayerId,
        self: roomState?.players.find(({ id }) => id === selfId),
        send: connection.send,
    });
    const nickname = session?.pseudo ?? DEFAULT_NICKNAME;
    const color = session?.color ?? DEFAULT_COLOR;

    const currentHostId = roomState?.hostId ?? session?.hostId;
    const isHost = !currentHostId || !session?.playerId || currentHostId === session.playerId;
    const players = waitingRoomPlayers({
        roomState,
        selfId,
        nickname,
        color,
        ready: ready.ready,
        isHost,
        hostId: currentHostId,
    });
    const scorePlayers = toScorePlayers({
        roomState,
        standings: game.standings,
        round: game.game?.round ?? null,
        selfId: session?.playerId,
        showRoundResults: game.game?.phase === "reveal" || game.game?.phase === "results",
        revealNavigable: game.game?.phase === "reveal",
        fallbackSelf: {
            name: `${nickname} (toi)`,
            color: playerColorClassName(color),
        },
    });

    return (
        <VoiceOpenContext value={voiceOpen}>
            {session?.token && session.sessionToken && (
                <LobbyRealtimeSync
                    roomCode={roomCode}
                    token={session.token}
                    sessionToken={session.sessionToken}
                    tokenConsumed={session.tokenConsumed ?? false}
                    ready={ready.ready}
                    onMessage={lobby.handleServerMessage}
                    onConnectionChange={lobby.setConnection}
                />
            )}
            {connection.status === "reconnecting" && (
                <ConnectionLostToast
                    retryInMs={connection.retryInMs}
                    onRetry={connection.retryNow}
                />
            )}
            {connection.status === "replaced" && (
                <ConnectionBanner
                    title="Cette partie est ouverte dans un autre onglet"
                    detail="Tes actions ici ne sont plus envoyées."
                    actionLabel="Reprendre ici"
                    onAction={connection.retryNow}
                />
            )}
            {lobby.hostChange.notice && (
                <HostChangedDialog
                    {...lobby.hostChange.notice}
                    onAcknowledge={lobby.hostChange.dismiss}
                />
            )}
            {game.game && game.game.phase !== "lobby" ? (
                <CameraSlotContext
                    value={
                        session && (
                            <CameraTile
                                voice={voice}
                                camera={camera}
                                roomCode={roomCode}
                                sessionToken={session.sessionToken}
                                selfId={selfId}
                                players={roomState?.players ?? []}
                            />
                        )
                    }
                >
                    <LobbyRoundView
                        roomCode={roomCode}
                        game={game.game}
                        playerId={session?.playerId}
                        roomState={roomState}
                        standings={game.standings}
                        titles={game.titles}
                        scorePlayers={scorePlayers}
                        round={round}
                        favorite={lobby.favorite}
                        guess={lobby.guess}
                        bestTakes={lobby.replay}
                        serverNow={connection.serverNow}
                        playerCount={players.length}
                        isHost={isHost}
                        send={connection.send}
                        spectatorCount={lobby.spectatorCount}
                        replay={{
                            replaying: actions.replaying,
                            error: actions.replayError,
                            onPlayAgain: actions.playAgain,
                        }}
                        imitation={{
                            onAudio: lobby.imitation.uploadTakeAudio,
                            onFeatures: lobby.imitation.submitImitation,
                        }}
                    />
                </CameraSlotContext>
            ) : (
                <LobbyWaitingRoom
                    roomCode={roomCode}
                    spectatorCount={lobby.spectatorCount}
                    players={players}
                    speakingIds={voice.speakingIds}
                    isHost={isHost}
                    rounds={actions.rounds}
                    onRoundsChange={actions.setRounds}
                    advance={actions.advance}
                    onAdvanceChange={actions.setAdvance}
                    starting={actions.starting}
                    startError={actions.startError}
                    packs={packs}
                    mode={mode}
                    voice={lobby.voice}
                    onStart={actions.startGame}
                    otherPlayersCount={roomState ? roomState.players.length - 1 : 0}
                    notReadyNames={
                        roomState ? blockingPlayerNames(roomState.players, roomState.hostId) : []
                    }
                    ready={ready.ready}
                    onToggleReady={ready.toggleReady}
                    keepTakes={lobby.replay.keepTakes}
                    onKeepTakesChange={lobby.replay.changeKeepTakes}
                />
            )}
            {voiceOpen !== null && session && (
                <>
                    {/* Sur mobile, laisse défiler le bas de l'écran au-dessus du dock. */}
                    <div aria-hidden className="h-16 shrink-0 lg:hidden" />
                    <VoiceDock
                        voice={voice}
                        camera={camera}
                        open={voiceOpen}
                        roomCode={roomCode}
                        sessionToken={session.sessionToken}
                        selfId={selfId}
                        isHost={isHost}
                        players={roomState?.players ?? []}
                    />
                </>
            )}
        </VoiceOpenContext>
    );
};

export default LobbyPage;
