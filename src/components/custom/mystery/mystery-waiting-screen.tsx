import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import MysteryLayout from "./mystery-layout";

type MysteryWaitingScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    headline: string;
    secondsLeft: number | null;
    choices: readonly string[];
};

const MysteryWaitingScreen = ({ choices, ...layout }: MysteryWaitingScreenProps) => (
    <MysteryLayout {...layout}>
        <p className="text-center font-bold text-muted-foreground">
            Tu entendras son imitation, puis tu devineras le son parmi :
        </p>
        <ul aria-label="Sons possibles" className="flex flex-wrap justify-center gap-2">
            {choices.map((choice) => (
                <li
                    key={choice}
                    className="rounded-base border-2 border-border bg-secondary-background px-3 py-1 font-bold"
                >
                    {choice}
                </li>
            ))}
        </ul>
    </MysteryLayout>
);

export default MysteryWaitingScreen;
