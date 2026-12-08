import { cn } from "@/lib/utils";

export const MAX_BAR_HEIGHT = 114;

type WaveformProps = {
    bars: number[];
    progress: number;
    className?: string;
    playedClassName?: string;
    maxBarHeight?: number;
    label?: string;
};

export default function Waveform({
    bars,
    progress,
    className,
    playedClassName = "bg-main",
    maxBarHeight = MAX_BAR_HEIGHT,
    label,
}: WaveformProps) {
    const played = Math.round(Math.min(Math.max(progress, 0), 1) * bars.length);

    return (
        <div
            className={cn(
                "flex h-21 w-full items-center justify-center gap-0.5 lg:h-28.5 lg:gap-1",
                className,
            )}
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
        >
            {bars.map((h, i) => (
                <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: barres à position fixe, des hauteurs peuvent se répéter
                    key={i}
                    style={{ height: `${(h / maxBarHeight) * 100}%` }}
                    className={cn(
                        "max-w-1.75 min-w-0 flex-1 rounded-[3.5px]",
                        i < played ? playedClassName : "bg-muted-foreground opacity-35",
                    )}
                />
            ))}
        </div>
    );
}
