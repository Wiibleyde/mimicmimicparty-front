import { Fragment } from "react";
import { cn } from "@/lib/utils";

export const MAX_BAR_HEIGHT = 114;

type WaveformProps = {
    bars: number[];
    progress: number;
    className?: string;
    playedClassName?: string;
    maxBarHeight?: number;
    label?: string;
    /** Nombre de barres de l'axe : chaque barre a sa place, celles qui manquent restent vides. */
    slots?: number;
};

export default function Waveform({
    bars,
    progress,
    className,
    playedClassName = "bg-main",
    maxBarHeight = MAX_BAR_HEIGHT,
    label,
    slots,
}: WaveformProps) {
    const length = slots ?? bars.length;
    const reached = Math.min(Math.max(progress, 0), 1) * length;
    const played = slots ? Math.floor(reached) : Math.round(reached);

    return (
        <div
            className={cn(
                "flex h-21 w-full items-center lg:h-28.5",
                slots ? "justify-start" : "justify-center gap-0.5 lg:gap-1",
                className,
            )}
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
        >
            {Array.from({ length }, (_, i) => {
                const bar =
                    bars[i] === undefined ? null : (
                        <span
                            style={{ height: `${(bars[i] / maxBarHeight) * 100}%` }}
                            className={cn(
                                "max-w-1.75 min-w-0 rounded-[3.5px]",
                                slots ? "w-[55%]" : "flex-1",
                                i < played ? playedClassName : "bg-muted-foreground opacity-35",
                            )}
                        />
                    );
                return (
                    <Fragment
                        // biome-ignore lint/suspicious/noArrayIndexKey: barres à position fixe, des hauteurs peuvent se répéter
                        key={i}
                    >
                        {slots ? (
                            <div className="flex h-full min-w-0 flex-1 items-center justify-center">
                                {bar}
                            </div>
                        ) : (
                            bar
                        )}
                    </Fragment>
                );
            })}
        </div>
    );
}
