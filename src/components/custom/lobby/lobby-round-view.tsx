import RoundIntermissionScreen from "@/components/custom/round/round-intermission-screen";
import RoundListeningScreen from "@/components/custom/round/round-listening-screen";
import RoundLoadingScreen from "@/components/custom/round/round-loading-screen";
import RoundRevealScreen from "@/components/custom/round/round-reveal-screen";
import RoundTakeScreen from "@/components/custom/round/round-take-screen";
import FinalRankingScreen from "@/components/custom/scoreboard/final-ranking-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { useLobbyRound } from "@/hooks/lobby/use-lobby-round";
import { apiUrl } from "@/lib/api/url";
import { toFinalRanking } from "@/lib/lobby/final-ranking";
import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import type { Standings } from "@/lib/lobby/score-board";
import type { TakeAudio } from "@/lib/take/take-recorder";
import type { PhaseChange, SoundFeatures } from "@/lib/ws/protocol";

type LobbyRoundViewProps = {
    roomCode: string;
    game: PhaseChange;
    playerId: string | undefined;
    roomState: RoomState | null;
    standings: Standings;
    scorePlayers: ScorePlayer[];
    round: ReturnType<typeof useLobbyRound>;
    serverNow: () => number;
    playerCount: number;
    isHost: boolean;
    replay: { replaying: boolean; error: string | null; onPlayAgain: () => void };
    imitation: {
        onAudio: (audio: TakeAudio) => void;
        onFeatures: (features: SoundFeatures) => Promise<void>;
    };
};

const LobbyRoundView = ({
    roomCode,
    game,
    playerId,
    roomState,
    standings,
    scorePlayers,
    round,
    serverNow,
    playerCount,
    isHost,
    replay,
    imitation,
}: LobbyRoundViewProps) => {
    const { view, playback, preload, roundPreload, roundProgress, intermissionSecondsLeft } = round;
    const roundNumber = (game.round?.index ?? 0) + 1;
    const roundTotal = game.round?.total ?? 1;
    const { revealRound } = view;

    if (view.skippedFromRound) {
        return (
            <RoundIntermissionScreen
                roomCode={roomCode}
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                secondsLeft={intermissionSecondsLeft}
                message="Le son n'a pas chargé à temps : tu ne joues pas cette manche."
            />
        );
    }
    if (game.phase === "listening") {
        return (
            <RoundListeningScreen
                roomCode={roomCode}
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                status={playback.status}
                waveform={playback.peaks}
                currentTime={playback.currentTime}
                duration={playback.duration}
            />
        );
    }
    if (game.phase === "imitating") {
        return (
            <RoundTakeScreen
                roomCode={roomCode}
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                maxSeconds={round.imitatingMaxSeconds}
                deadline={view.imitatingDeadline}
                serverNow={serverNow}
                players={scorePlayers}
                sound={
                    game.round?.soundId && game.round.soundUrl
                        ? { id: game.round.soundId, url: game.round.soundUrl }
                        : null
                }
                showReferencePitch
                onImitation={{ onAudio: imitation.onAudio, onFeatures: imitation.onFeatures }}
            />
        );
    }
    if (game.phase === "loading") {
        return (
            <RoundLoadingScreen
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                status={roundPreload.status}
                slow={roundPreload.slow}
                readyCount={roundProgress?.ready ?? 0}
                playerCount={roundProgress?.total ?? playerCount}
                onRetry={preload.retry}
            />
        );
    }
    if (game.phase === "finished") {
        return (
            <FinalRankingScreen
                players={toFinalRanking(standings.entries, roomState?.players ?? [], playerId)}
                isHost={isHost}
                replaying={replay.replaying}
                error={replay.error}
                onPlayAgain={replay.onPlayAgain}
            />
        );
    }
    if (revealRound?.revealedPlayerId && revealRound.revealedScore) {
        return (
            <RoundRevealScreen
                key={`${revealRound.id}:${revealRound.revealedPlayerId}`}
                roundNumber={revealRound.index + 1}
                roundTotal={revealRound.total}
                players={scorePlayers}
                revealedNickname={nicknameOf(roomState, revealRound.revealedPlayerId)}
                revealedIsSelf={revealRound.revealedPlayerId === playerId}
                score={revealRound.revealedScore}
                soundUrl={revealRound.soundUrl ? apiUrl(revealRound.soundUrl) : null}
                takeUrl={revealRound.takeUrl ? apiUrl(revealRound.takeUrl) : null}
                nextStep={
                    intermissionSecondsLeft === null
                        ? null
                        : {
                              label: view.nextRevealedId
                                  ? nicknameOf(roomState, view.nextRevealedId)
                                  : "Résultats",
                              secondsLeft: intermissionSecondsLeft,
                          }
                }
            />
        );
    }
    return (
        <RoundIntermissionScreen
            roomCode={roomCode}
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={scorePlayers}
            secondsLeft={intermissionSecondsLeft}
        />
    );
};

export default LobbyRoundView;
