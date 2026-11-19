import type { AudioPlayer } from "@/hooks/use-audio-player";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format-time";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

interface Criterion {
    label: string;
    value: number;
    color: string;
}

interface ResultTrack {
    peaks: number[];
    player: AudioPlayer;
}

interface TakeTrack extends ResultTrack {
    label: string;
    replayLabel: string;
}

interface ResultCardProps {
    label: string;
    score: number;
    maxScore: number;
    verdict: string;
    criteria: Criterion[];
    original: ResultTrack;
    take: TakeTrack | null;
}

const ResultCard = ({
    label,
    score,
    maxScore,
    verdict,
    criteria,
    original,
    take,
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
                </div>
            </CardContent>
        </Card>
    );
};

interface ComparisonRowProps {
    label: string;
    track: ResultTrack;
    color: string;
}

const MIN_BAR_RATIO = 0.1;

const ComparisonRow = ({ label, track, color }: ComparisonRowProps) => {
    const { peaks, player } = track;
    const started = player.status === "playing" || player.status === "paused";
    const played =
        started && player.duration > 0
            ? Math.round((player.currentTime / player.duration) * peaks.length)
            : peaks.length;

    return (
        <div className="flex flex-col gap-1 @min-[520px]/detail:flex-row @min-[520px]/detail:items-center @min-[520px]/detail:gap-3">
            <span className="text-sm font-medium text-foreground @min-[520px]/detail:w-35 @min-[520px]/detail:shrink-0">
                {label}
            </span>
            <div className="flex min-w-0 items-center gap-3 @min-[520px]/detail:contents">
                <div
                    className="flex h-9.25 min-w-0 flex-1 items-center justify-between @min-[520px]/detail:flex-none @min-[520px]/detail:justify-start @min-[520px]/detail:gap-1"
                    aria-hidden="true"
                >
                    {peaks.map((peak, i) => (
                        <span
                            // biome-ignore lint/suspicious/noArrayIndexKey: <static decorative bars>
                            key={i}
                            className={cn(
                                "w-1.25 min-w-0 shrink rounded-[3px] @min-[520px]/detail:shrink-0",
                                color,
                                i >= played && "opacity-35",
                            )}
                            style={{ height: `${Math.max(peak, MIN_BAR_RATIO) * 100}%` }}
                        />
                    ))}
                </div>
                <span className="w-12 shrink-0 font-mono text-xs font-bold text-muted-foreground">
                    {formatTime(started ? player.currentTime : player.duration)}
                </span>
            </div>
        </div>
    );
};

export default ResultCard;
