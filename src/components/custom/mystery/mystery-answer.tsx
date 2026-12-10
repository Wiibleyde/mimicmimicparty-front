import { answerName, answerRows } from "@/lib/mystery/mystery-view";
import { cn } from "@/lib/utils";
import type { PhaseMystery } from "@/lib/ws/protocol";

type MysteryAnswerProps = {
    mystery: PhaseMystery;
    nameOf: (playerId: string) => string;
};

const MysteryAnswer = ({ mystery, nameOf }: MysteryAnswerProps) => {
    const answer = answerName(mystery);
    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            {answer && (
                <p className="text-center text-lg font-bold text-foreground">
                    C'était : <span className="font-extrabold">{answer}</span>
                </p>
            )}
            <ol aria-label="Réponses" className="flex w-full flex-col gap-2">
                {answerRows(mystery, nameOf).map((row) => (
                    <li
                        key={row.playerId}
                        className={cn(
                            "flex items-center gap-3 rounded-base border-2 border-border px-3 py-2",
                            row.found ? "bg-chart-2" : "bg-secondary-background",
                        )}
                    >
                        <div className="flex min-w-0 flex-1 flex-col">
                            <p className="truncate font-bold text-foreground">{row.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{row.detail}</p>
                        </div>
                        <p className="font-mono text-sm font-bold text-foreground">+{row.points}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
};

export default MysteryAnswer;
