import type { ReactNode } from "react";
import ComparisonRow, {
    type ResultTrack,
    type TakeTrack,
} from "@/components/custom/scoreboard/comparison-row";
import { Badge } from "@/components/ui/badge";
import { verdictOf } from "@/lib/scoreboard/verdict";
import { cn } from "@/lib/utils";

const MAX_SCORE = 100;

interface Criterion {
    label: string;
    value: number;
    color: string;
}

interface ResultCardProps {
    label: string;
    score: number;
    boost?: string | null;
    criteria: Criterion[];
    original: ResultTrack;
    take: TakeTrack | null;
    action?: ReactNode;
}

const ResultCard = ({ label, score, boost, criteria, original, take, action }: ResultCardProps) => {
    const toggleOriginal = () => {
        take?.player.stop();
        original.player.toggle();
    };
    const toggleTake = () => {
        original.player.stop();
        take?.player.toggle();
    };

    const verdict = verdictOf(score);

    return (
        <div className="flex w-full flex-col items-center justify-center gap-6 @min-[700px]:flex-row @min-[700px]:gap-10">
            <div className="flex w-56 shrink-0 flex-col items-center gap-2 text-center">
                <img
                    src={verdict.mascot}
                    alt=""
                    className="size-28 select-none lg:size-36"
                    draggable={false}
                />
                <h1 className="max-w-full truncate font-grotesque text-2xl font-extrabold text-foreground">
                    {label}
                </h1>
                <p className="flex items-baseline gap-1.5 font-grotesque text-foreground">
                    <span className="text-8xl leading-none font-extrabold tracking-[-3px]">
                        {score}
                    </span>
                    <span className="text-2xl font-medium">/{MAX_SCORE}</span>
                </p>
                <Badge className="bg-chart-2 text-sm font-bold">{verdict.label}</Badge>
                {boost && <Badge className="bg-chart-4 text-sm font-bold">{boost}</Badge>}
            </div>
            <div className="@container/detail flex w-full max-w-130 min-w-0 flex-col gap-4.5">
                {criteria.map(({ label, value, color }) => (
                    <div key={label} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-foreground">{label}</span>
                            <span className="font-mono text-xl leading-[1.2] font-bold text-foreground">
                                {value}
                            </span>
                        </div>
                        <div
                            className="h-3.5 overflow-hidden rounded-full border-2 border-border bg-secondary-background"
                            role="progressbar"
                            aria-label={label}
                            aria-valuemin={0}
                            aria-valuemax={MAX_SCORE}
                            aria-valuenow={value}
                        >
                            <div
                                className={cn("h-full border-r-2 border-border", color)}
                                style={{ width: `${(value / MAX_SCORE) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
                <p className="mt-1 font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    Réécouter
                </p>
                <ComparisonRow
                    label="Original"
                    track={original}
                    color="bg-chart-3"
                    onToggle={toggleOriginal}
                />
                {take && (
                    <ComparisonRow
                        label={take.label}
                        track={take}
                        color="bg-main"
                        onToggle={toggleTake}
                    />
                )}
                {action}
            </div>
        </div>
    );
};

export default ResultCard;
