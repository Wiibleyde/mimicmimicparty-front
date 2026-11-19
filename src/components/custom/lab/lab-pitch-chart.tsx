import {
    CHART_HEIGHT,
    CHART_PADDING,
    CHART_WIDTH,
    pitchChartLayout,
} from "@/lib/lab/pitch-chart-layout";
import type { SoundFeatures } from "@/lib/ws/protocol";

const MIDI_LABEL_GAP = 6;
const MIDI_LABEL_BASELINE = 4;
const TIME_LABEL_BOTTOM = 8;

type LabPitchChartProps = {
    reference: SoundFeatures;
    imitation: SoundFeatures | null;
    /** Décalage retenu par le score de rythme (imitation moins référence), en ms. */
    shiftMs: number | null;
    /** Transposition retenue par le score de pitch, en demi-tons. */
    shiftSemitones: number | null;
};

const LabPitchChart = ({ reference, imitation, shiftMs, shiftSemitones }: LabPitchChartProps) => {
    const layout = pitchChartLayout(reference, imitation, shiftMs, shiftSemitones);
    const { x, y } = layout;

    return (
        <figure className="flex w-full flex-col gap-2">
            <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className="w-full rounded-base border-2 border-border bg-white"
                role="img"
                aria-label="Courbes de pitch de la référence et de l'imitation, attaques en traits verticaux"
            >
                {layout.semitoneTicks.map((midi) => (
                    <g key={`midi-${midi}`}>
                        <line
                            x1={CHART_PADDING.left}
                            x2={CHART_WIDTH - CHART_PADDING.right}
                            y1={y(midi)}
                            y2={y(midi)}
                            className="stroke-border/10"
                        />
                        <text
                            x={CHART_PADDING.left - MIDI_LABEL_GAP}
                            y={y(midi) + MIDI_LABEL_BASELINE}
                            textAnchor="end"
                            className="fill-muted-foreground text-[11px]"
                        >
                            {midi}
                        </text>
                    </g>
                ))}
                {layout.timeTicks.map((timeMs) => (
                    <text
                        key={`s-${timeMs}`}
                        x={x(timeMs)}
                        y={CHART_HEIGHT - TIME_LABEL_BOTTOM}
                        textAnchor="middle"
                        className="fill-muted-foreground text-[11px]"
                    >
                        {(timeMs / 1000).toLocaleString("fr-FR")} s
                    </text>
                ))}
                {reference.onsets.map((onset) => (
                    <line
                        key={`ref-onset-${onset}`}
                        data-testid="reference-onset"
                        x1={x(onset)}
                        x2={x(onset)}
                        y1={CHART_PADDING.top}
                        y2={CHART_HEIGHT - CHART_PADDING.bottom}
                        className="stroke-chart-3"
                        strokeWidth={2}
                    />
                ))}
                {layout.imitationOnsets.map((onset) => (
                    <line
                        key={`imitation-onset-${onset}`}
                        data-testid="imitation-onset"
                        x1={x(onset)}
                        x2={x(onset)}
                        y1={CHART_PADDING.top}
                        y2={CHART_HEIGHT - CHART_PADDING.bottom}
                        className="stroke-chart-1"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                    />
                ))}
                {layout.referenceRuns.map((run) => (
                    <polyline
                        key={`ref-${run[0]?.timeMs}`}
                        data-testid="reference-pitch"
                        points={layout.polyline(run)}
                        fill="none"
                        className="stroke-chart-3"
                        strokeWidth={3}
                    />
                ))}
                {layout.imitationRuns.map((run) => (
                    <polyline
                        key={`imitation-${run[0]?.timeMs}`}
                        data-testid="imitation-pitch"
                        points={layout.polyline(run)}
                        fill="none"
                        className="stroke-chart-1"
                        strokeWidth={2}
                    />
                ))}
            </svg>
            <figcaption className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <span className="inline-block h-1 w-5 bg-chart-3" /> Référence
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="inline-block h-1 w-5 bg-chart-1" /> Imitation, recalée de{" "}
                    {shiftMs ?? 0} ms et {shiftSemitones ?? 0} demi-tons
                </span>
                <span>Demi-tons MIDI (69 = la 440 Hz), attaques en traits verticaux</span>
            </figcaption>
        </figure>
    );
};

export default LabPitchChart;
