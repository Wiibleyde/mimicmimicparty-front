import { cn } from "@/lib/utils";

const MIN_BAR_PERCENT = 6;

type TimelineBarsProps = {
    bars: number[];
    slots: number;
    progress: number;
    playedClassName: string;
};

const TimelineBars = ({ bars, slots, progress, playedClassName }: TimelineBarsProps) => {
    const played = Math.round(progress * slots);

    return (
        <div className="flex h-11 w-full items-center lg:h-14" aria-hidden>
            {Array.from({ length: slots }, (_, i) => (
                <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: emplacements à position fixe sur l'axe de la prise
                    key={i}
                    className="flex h-full min-w-0 flex-1 items-center justify-center"
                >
                    {i < bars.length && (
                        <span
                            style={{ height: `${Math.max(MIN_BAR_PERCENT, bars[i] * 100)}%` }}
                            className={cn(
                                "w-[55%] max-w-1.75 rounded-[3.5px]",
                                i < played ? playedClassName : "bg-muted-foreground opacity-35",
                            )}
                        />
                    )}
                </div>
            ))}
        </div>
    );
};

export default TimelineBars;
