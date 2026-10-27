// waveform.tsx
import { cn } from "@/lib/utils";

type WaveformProps = {
    bars: number[];
    progress: number;
    className?: string;
};

export function Waveform({ bars, progress, className }: WaveformProps) {
    const played = Math.round(Math.min(Math.max(progress, 0), 1) * bars.length);

    return (
        <div
            className={cn("flex h-28.5 items-center gap-1", className)}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
        >
            {bars.map((h, i) => (
                <span
                    key={h}
                    style={{ height: h }}
                    className={cn(
                        "w-1.75 shrink-0 rounded-[3.5px]",
                        i < played ? "bg-main" : "bg-muted-foreground opacity-35",
                    )}
                />
            ))}
        </div>
    );
}
