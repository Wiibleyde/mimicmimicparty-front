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

const WAVEFORM_CLASS_NAME = "h-11 lg:h-12";
/** Le fond masque le curseur de lecture derrière le texte. */
const LABEL_CLASS_NAME =
    "relative z-10 w-fit bg-background pr-2 text-sm font-medium text-muted-foreground";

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
            aria-label="Position dans le son à imiter"
            className="w-full max-w-130 rounded-base border-2 border-border bg-background px-4 py-3"
        >
            <div className="flex items-baseline justify-between gap-2 font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] uppercase">
                <h2 className="text-muted-foreground">Le rythme</h2>
                <p className="text-foreground">
                    {formatSeconds(elapsedSeconds)} / {formatSeconds(maxSeconds)}
                </p>
            </div>
            <div className="relative mt-2 flex flex-col gap-1">
                <p className={LABEL_CLASS_NAME}>Son à imiter</p>
                <Waveform
                    bars={referenceBars}
                    slots={slots}
                    progress={progress}
                    playedClassName="bg-chart-3"
                    className={WAVEFORM_CLASS_NAME}
                    label="Son à imiter"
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
                <p className={LABEL_CLASS_NAME}>Ta voix</p>
                <Waveform
                    bars={voiceBars}
                    slots={slots}
                    progress={progress}
                    playedClassName="bg-chart-1"
                    className={WAVEFORM_CLASS_NAME}
                    label="Ta voix"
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
