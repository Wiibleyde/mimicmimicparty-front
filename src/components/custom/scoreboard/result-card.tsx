import type { ReactNode } from "react";
import ComparisonRow, {
    type ResultTrack,
    type TakeTrack,
} from "@/components/custom/scoreboard/comparison-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Criterion {
    label: string;
    value: number;
    color: string;
}

interface ResultCardProps {
    label: string;
    score: number;
    maxScore: number;
    verdict: string;
    boost?: string | null;
    criteria: Criterion[];
    original: ResultTrack;
    take: TakeTrack | null;
    action?: ReactNode;
}

const ResultCard = ({
    label,
    score,
    maxScore,
    verdict,
    boost,
    criteria,
    original,
    take,
    action,
}: ResultCardProps) => {
    return (
        <Card className="@container w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-8 px-5 lg:px-10 @min-[700px]:flex-row @min-[700px]:gap-10">
                <div className="flex w-52.75 shrink-0 flex-col items-center gap-2">
                    <img
                        src="/blob/win.svg"
                        alt=""
                        width={150}
                        height={150}
                        className="size-37.5 select-none"
                        draggable={false}
                    />
                    <p className="font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                        {label}
                    </p>
                    <p className="flex items-baseline gap-1.5 font-grotesque text-foreground">
                        <span className="text-[120px] leading-none font-extrabold tracking-[-3px]">
                            {score}
                        </span>
                        <span className="text-2xl font-medium">/{maxScore}</span>
                    </p>
                    <Badge className="bg-chart-2">{verdict}</Badge>
                    {boost && <Badge className="bg-chart-4">{boost}</Badge>}
                </div>
                <div className="@container/detail flex w-full max-w-130 min-w-0 flex-col gap-4.5">
                    <h2 className="font-grotesque text-2xl font-bold text-foreground">
                        Détail de la note
                    </h2>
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
                                aria-valuemax={maxScore}
                                aria-valuenow={value}
                            >
                                <div
                                    className={cn("h-full border-r-2 border-border", color)}
                                    style={{ width: `${(value / maxScore) * 100}%` }}
                                />
                            </div>
                        </div>
                    ))}
                    <p className="font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                        Comparaison
                    </p>
                    <ComparisonRow label="Original" track={original} color="bg-chart-3" />
                    {take && <ComparisonRow label={take.label} track={take} color="bg-main" />}
                    <div className="flex flex-wrap gap-3">
                        {take && (
                            <Button
                                variant="neutral"
                                disabled={take.player.status === "error"}
                                onClick={() => {
                                    original.player.stop();
                                    take.player.toggle();
                                }}
                            >
                                {take.player.isPlaying ? "Pause" : take.replayLabel}
                            </Button>
                        )}
                        <Button
                            variant="neutral"
                            disabled={original.player.status === "error"}
                            onClick={() => {
                                take?.player.stop();
                                original.player.toggle();
                            }}
                        >
                            {original.player.isPlaying ? "Pause" : "Écouter l'original"}
                        </Button>
                    </div>
                    {action}
                </div>
            </CardContent>
        </Card>
    );
};

export default ResultCard;
