import RoundListeningScreen from "@/components/custom/round/round-listening-screen";
import RoundLoadingScreen from "@/components/custom/round/round-loading-screen";
import RoundTakeScreen from "@/components/custom/round/round-take-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import ChainWaitingScreen from "@/components/custom/telephone/chain-waiting-screen";
import type { useLobbyGuess } from "@/hooks/lobby/use-lobby-guess";
import type { useLobbyRound } from "@/hooks/lobby/use-lobby-round";
import { wheelSubtitle } from "@/lib/lobby/wheel-subtitle";
import type { TakeAudio } from "@/lib/take/take-recorder";
import { activeLinkHeadline, chainSteps, selfLinkHint } from "@/lib/telephone/chain-steps";
import type { PhaseChange, SoundFeatures } from "@/lib/ws/protocol";
import LobbyMysteryView from "./lobby-mystery-view";
import LobbyWheelView from "./lobby-wheel-view";

export const ACTIVE_ROUND_PHASES: PhaseChange["phase"][] = [
    "wheel",
    "loading",
    "listening",
    "imitating",
    "guessing",
];

type LobbyActiveRoundViewProps = {
    roomCode: string;
    game: PhaseChange;
    selfId: string | undefined;
    nameOf: (playerId: string) => string;
    scorePlayers: ScorePlayer[];
    round: ReturnType<typeof useLobbyRound>;
    serverNow: () => number;
    playerCount: number;
    presentIds: string[];
    guess: ReturnType<typeof useLobbyGuess>;
    imitation: {
        onAudio: (audio: TakeAudio) => void;
        onFeatures: (features: SoundFeatures) => Promise<void>;
    };
};

const LobbyActiveRoundView = ({
    roomCode,
    game,
    selfId,
    nameOf,
    scorePlayers,
    round,
    serverNow,
    playerCount,
    presentIds,
    guess,
    imitation,
}: LobbyActiveRoundViewProps) => {
    const { view, playback, preload, roundPreload, roundProgress } = round;
    const roundNumber = (game.round?.index ?? 0) + 1;
    const roundTotal = game.round?.total ?? 1;
    const chain = game.round?.chain ?? null;
    const mystery = game.round?.mystery ?? null;

    if (game.phase === "wheel") {
        return game.round ? (
            <LobbyWheelView
                key={game.round.id}
                roomCode={roomCode}
                round={game.round}
                subtitle={wheelSubtitle(game.round, nameOf)}
                deadline={game.deadline}
                players={scorePlayers}
                serverNow={serverNow}
            />
        ) : null;
    }
    if (view.chainWaiting && chain) {
        return (
            <ChainWaitingScreen
                roomCode={roomCode}
                roundNumber={roundNumber}
                roundTotal={roundTotal}
                players={scorePlayers}
                headline={activeLinkHeadline(chain, game.phase, nameOf)}
                hint={selfLinkHint(chain, selfId)}
                secondsLeft={round.turnSecondsLeft}
                steps={chainSteps(chain, selfId, nameOf)}
            />
        );
    }
    if (game.round && mystery && (view.mysteryWaiting || game.phase === "guessing")) {
        return (
            <LobbyMysteryView
                roomCode={roomCode}
                phase={game.phase}
                round={game.round}
                mystery={mystery}
                selfId={selfId}
                nameOf={nameOf}
                scorePlayers={scorePlayers}
                secondsLeft={round.turnSecondsLeft}
                presentIds={presentIds}
                guess={guess}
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
                showReferencePitch={view.showReferencePitch}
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
            solo={chain !== null || mystery !== null}
        />
    );
};

export default LobbyActiveRoundView;
