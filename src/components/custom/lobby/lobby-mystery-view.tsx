import MysteryGuessScreen from "@/components/custom/mystery/mystery-guess-screen";
import MysteryWaitingScreen from "@/components/custom/mystery/mystery-waiting-screen";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { useLobbyGuess } from "@/hooks/lobby/use-lobby-guess";
import { isImitator, waitingHeadline } from "@/lib/mystery/mystery-view";
import type { PhaseChange, PhaseMystery, PhaseRound } from "@/lib/ws/protocol";

type LobbyMysteryViewProps = {
    roomCode: string;
    phase: PhaseChange["phase"];
    round: PhaseRound;
    mystery: PhaseMystery;
    selfId: string | undefined;
    nameOf: (playerId: string) => string;
    scorePlayers: ScorePlayer[];
    secondsLeft: number | null;
    playerCount: number;
    guess: ReturnType<typeof useLobbyGuess>;
};

const LobbyMysteryView = ({
    roomCode,
    phase,
    round,
    mystery,
    selfId,
    nameOf,
    scorePlayers,
    secondsLeft,
    playerCount,
    guess,
}: LobbyMysteryViewProps) => {
    const layout = {
        roomCode,
        roundNumber: round.index + 1,
        roundTotal: round.total,
        players: scorePlayers,
        secondsLeft,
    };
    if (phase !== "guessing") {
        return (
            <MysteryWaitingScreen
                {...layout}
                headline={waitingHeadline(mystery, phase, nameOf)}
                choices={mystery.choices ?? []}
            />
        );
    }
    return (
        <MysteryGuessScreen
            {...layout}
            mystery={mystery}
            imitatorName={nameOf(mystery.imitatorId)}
            isImitator={isImitator(mystery, selfId)}
            guesserCount={Math.max(playerCount - 1, mystery.guessedIds.length)}
            selectedChoice={mystery.ownChoice ?? guess.pendingChoice(round.id)}
            onGuess={(choice) => guess.guess(round.id, choice)}
        />
    );
};

export default LobbyMysteryView;
