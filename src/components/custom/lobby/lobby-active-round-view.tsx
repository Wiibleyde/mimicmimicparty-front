import RoundListeningScreen from "@/components/custom/round/round-listening-screen";
import RoundLoadingScreen from "@/components/custom/round/round-loading-screen";
import RoundTakeScreen from "@/components/custom/round/round-take-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { useLobbyRound } from "@/hooks/lobby/use-lobby-round";
import type { TakeAudio } from "@/lib/take/take-recorder";
import type { PhaseChange, SoundFeatures } from "@/lib/ws/protocol";
import LobbyWheelView from "./lobby-wheel-view";

export const ACTIVE_ROUND_PHASES: PhaseChange["phase"][] = [
    "wheel",
    "loading",
    "listening",
    "imitating",
];

type LobbyActiveRoundViewProps = {
    roomCode: string;
    game: PhaseChange;
    scorePlayers: ScorePlayer[];
    round: ReturnType<typeof useLobbyRound>;
    serverNow: () => number;
    playerCount: number;
    imitation: {
        onAudio: (audio: TakeAudio) => void;
        onFeatures: (features: SoundFeatures) => Promise<void>;
    };
};

const LobbyActiveRoundView = ({
    roomCode,
    game,
    scorePlayers,
    round,
    serverNow,
    playerCount,
    imitation,
}: LobbyActiveRoundViewProps) => {
    const { view, playback, preload, roundPreload, roundProgress } = round;
    const roundNumber = (game.round?.index ?? 0) + 1;
    const roundTotal = game.round?.total ?? 1;

    if (game.phase === "wheel") {
        return game.round ? (
            <LobbyWheelView
                key={game.round.id}
                roomCode={roomCode}
                round={game.round}
                deadline={game.deadline}
                players={scorePlayers}
                serverNow={serverNow}
            />
        ) : null;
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
};

export default LobbyActiveRoundView;
