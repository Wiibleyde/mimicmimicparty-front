import AudioPlayer from "@/components/custom/audio-player";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api/url";
import { cn } from "@/lib/utils";
import type { PhaseMystery } from "@/lib/ws/protocol";
import MysteryLayout from "./mystery-layout";

type MysteryGuessScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    secondsLeft: number | null;
    mystery: PhaseMystery;
    imitatorName: string;
    isImitator: boolean;
    progress: { answered: number; total: number };
    selectedChoice: number | null;
    onGuess: (choice: number) => void;
};

const MysteryGuessScreen = ({
    mystery,
    imitatorName,
    isImitator,
    progress,
    selectedChoice,
    onGuess,
    ...layout
}: MysteryGuessScreenProps) => {
    const answered = selectedChoice !== null;
    const headline = isImitator
        ? "Les autres devinent ton son…"
        : answered
          ? "Réponse envoyée !"
          : `Quel son ${imitatorName} imite ?`;
    return (
        <MysteryLayout {...layout} headline={headline}>
            {mystery.takeUrl && (
                <div className="w-full max-w-md">
                    <AudioPlayer
                        src={apiUrl(mystery.takeUrl)}
                        label={`Imitation de ${imitatorName}`}
                    />
                </div>
            )}
            {!isImitator && mystery.choices && (
                <div className="grid w-full max-w-md grid-cols-2 gap-2">
                    {mystery.choices.map((choice, index) => (
                        <Button
                            key={choice}
                            type="button"
                            variant="neutral"
                            size="lg"
                            aria-pressed={selectedChoice === index}
                            disabled={answered}
                            onClick={() => onGuess(index)}
                            className={cn(
                                "h-auto min-h-14 px-3 py-2 text-base font-bold whitespace-normal",
                                selectedChoice === index && "bg-chart-2 disabled:opacity-100",
                            )}
                        >
                            {choice}
                        </Button>
                    ))}
                </div>
            )}
            <p className="font-mono text-sm font-bold text-muted-foreground">
                {progress.answered} / {progress.total} ont répondu
            </p>
        </MysteryLayout>
    );
};

export default MysteryGuessScreen;
