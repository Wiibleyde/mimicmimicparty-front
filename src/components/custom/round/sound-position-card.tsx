import { takeProgress } from "@/lib/take/reference-timeline";
import Waveform from "./waveform";

type SoundPositionCardProps = {
    referenceBars: number[];
    onsets: number[];
    voiceBars: number[];
    slots: number;
    elapsedSeconds: number;
    maxSeconds: number;
};

const WAVEFORM_CLASS_NAME = "h-11 lg:h-14";

const formatSeconds = (seconds: number) =>
    `${seconds.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;

const SoundPositionCard = ({
    referenceBars,
    onsets,
    voiceBars,
    slots,
    elapsedSeconds,
    maxSeconds,
}: SoundPositionCardProps) => {
    const progress = takeProgress(elapsedSeconds, maxSeconds);

    return (
        <section
            aria-label="Position dans le son original"
            className="w-full max-w-130 rounded-base border-2 border-border bg-background px-4 py-3.5"
        >
            <div className="flex items-baseline justify-between gap-2 font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] uppercase">
                <h3 className="text-muted-foreground">
                    Position<span className="max-sm:hidden"> dans le son original</span>
                </h3>
                <p className="text-foreground">
                    {formatSeconds(elapsedSeconds)} / {formatSeconds(maxSeconds)}
                </p>
            </div>
            <div className="relative mt-2 flex flex-col gap-1">
                <p className="text-sm font-medium text-muted-foreground">Original</p>
                <Waveform
                    bars={referenceBars}
                    slots={slots}
                    progress={progress}
                    playedClassName="bg-chart-3"
                    className={WAVEFORM_CLASS_NAME}
                    label="Son original"
                />
                <div className="relative h-2" aria-hidden>
                    {onsets.map((onset) => (
                        <span
                            key={onset}
                            data-testid="onset"
                            style={{ left: `${onset * 100}%` }}
                            className="absolute top-0 size-2 -translate-x-1/2 rounded-full border border-border bg-chart-2"
                        />
                    ))}
                </div>
                <p className="text-sm font-medium text-muted-foreground">Ta prise</p>
                <Waveform
                    bars={voiceBars}
                    slots={slots}
                    progress={progress}
                    playedClassName="bg-chart-1"
                    className={WAVEFORM_CLASS_NAME}
                    label="Ta prise"
                />
                <span
                    data-testid="cursor"
                    aria-hidden
                    style={{ left: `${progress * 100}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground transition-[left] duration-100 ease-linear"
                />
            </div>
        </section>
    );
};

export default SoundPositionCard;
