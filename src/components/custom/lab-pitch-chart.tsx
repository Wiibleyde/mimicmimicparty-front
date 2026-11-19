import type { SoundFeatures } from "@/lib/ws/protocol";

const WIDTH = 800;
const HEIGHT = 280;
const PADDING = { top: 16, right: 16, bottom: 28, left: 40 };
const SEMITONE_MARGIN = 1;
const EMPTY_RANGE: [number, number] = [48, 72];
const TIME_TICK_STEPS_MS = [250, 500, 1000, 2000];
const MAX_TIME_TICKS = 10;
const SEMITONE_TICK_STEPS = [1, 2, 3, 6, 12];
const MAX_SEMITONE_TICKS = 8;

type Point = { timeMs: number; midi: number | null };

type LabPitchChartProps = {
    reference: SoundFeatures;
    imitation: SoundFeatures | null;
    /** Décalage retenu par le score de rythme (imitation moins référence), en ms. */
    shiftMs: number | null;
    /** Transposition retenue par le score de pitch, en demi-tons. */
    shiftSemitones: number | null;
};

const contour = ({ pitch, hopMs }: SoundFeatures, shiftMs: number, shiftSemitones: number) =>
    pitch.map(
        (midi, i): Point => ({
            timeMs: i * hopMs - shiftMs,
            midi: midi === null ? null : midi - shiftSemitones,
        }),
    );

function segments(points: Point[]): Point[][] {
    const runs: Point[][] = [];
    let run: Point[] = [];
    for (const point of points) {
        if (point.midi === null) {
            if (run.length > 0) runs.push(run);
            run = [];
        } else {
            run.push(point);
        }
    }
    if (run.length > 0) runs.push(run);
    return runs;
}

function midiRange(points: Point[]): [number, number] {
    const voiced = points.flatMap((point) => (point.midi === null ? [] : [point.midi]));
    if (voiced.length === 0) return EMPTY_RANGE;
    return [
        Math.floor(Math.min(...voiced)) - SEMITONE_MARGIN,
        Math.ceil(Math.max(...voiced)) + SEMITONE_MARGIN,
    ];
}

const LabPitchChart = ({ reference, imitation, shiftMs, shiftSemitones }: LabPitchChartProps) => {
    const referencePoints = contour(reference, 0, 0);
    const imitationPoints = imitation ? contour(imitation, shiftMs ?? 0, shiftSemitones ?? 0) : [];
    const imitationOnsets = imitation?.onsets.map((onset) => onset - (shiftMs ?? 0)) ?? [];
    const endMs = Math.max(
        reference.durationMs,
        ...(imitation ? [imitation.durationMs - (shiftMs ?? 0)] : []),
    );
    const startMs = Math.min(0, imitationPoints[0]?.timeMs ?? 0);
    const [minMidi, maxMidi] = midiRange([...referencePoints, ...imitationPoints]);
    const x = (timeMs: number) =>
        PADDING.left +
        ((timeMs - startMs) / Math.max(1, endMs - startMs)) *
            (WIDTH - PADDING.left - PADDING.right);
    const y = (midi: number) =>
        PADDING.top +
        ((maxMidi - midi) / (maxMidi - minMidi)) * (HEIGHT - PADDING.top - PADDING.bottom);
    const path = (run: Point[]) =>
        run.map((point) => `${x(point.timeMs).toFixed(1)},${y(point.midi ?? 0).toFixed(1)}`);
    const tickStepMs =
        TIME_TICK_STEPS_MS.find((step) => (endMs - startMs) / step <= MAX_TIME_TICKS) ?? 2000;
    const timeTicks = Array.from(
        { length: Math.floor(endMs / tickStepMs) - Math.ceil(startMs / tickStepMs) + 1 },
        (_, i) => (Math.ceil(startMs / tickStepMs) + i) * tickStepMs,
    );
    const semitoneStep =
        SEMITONE_TICK_STEPS.find((step) => (maxMidi - minMidi) / step <= MAX_SEMITONE_TICKS) ?? 12;
    const semitoneTicks = Array.from(
        { length: Math.floor((maxMidi - minMidi) / semitoneStep) + 1 },
        (_, i) => minMidi + i * semitoneStep,
    );

    return (
        <figure className="flex w-full flex-col gap-2">
            <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                className="w-full rounded-base border-2 border-border bg-white"
                role="img"
                aria-label="Courbes de pitch de la référence et de l'imitation, attaques en traits verticaux"
            >
                {semitoneTicks.map((midi) => (
                    <g key={`midi-${midi}`}>
                        <line
                            x1={PADDING.left}
                            x2={WIDTH - PADDING.right}
                            y1={y(midi)}
                            y2={y(midi)}
                            className="stroke-border/10"
                        />
                        <text
                            x={PADDING.left - 6}
                            y={y(midi) + 4}
                            textAnchor="end"
                            className="fill-muted-foreground text-[11px]"
                        >
                            {midi}
                        </text>
                    </g>
                ))}
                {timeTicks.map((timeMs) => (
                    <text
                        key={`s-${timeMs}`}
                        x={x(timeMs)}
                        y={HEIGHT - 8}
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
                        y1={PADDING.top}
                        y2={HEIGHT - PADDING.bottom}
                        className="stroke-chart-3"
                        strokeWidth={2}
                    />
                ))}
                {imitationOnsets.map((onset) => (
                    <line
                        key={`imitation-onset-${onset}`}
                        data-testid="imitation-onset"
                        x1={x(onset)}
                        x2={x(onset)}
                        y1={PADDING.top}
                        y2={HEIGHT - PADDING.bottom}
                        className="stroke-chart-1"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                    />
                ))}
                {segments(referencePoints).map((run) => (
                    <polyline
                        key={`ref-${run[0]?.timeMs}`}
                        data-testid="reference-pitch"
                        points={path(run).join(" ")}
                        fill="none"
                        className="stroke-chart-3"
                        strokeWidth={3}
                    />
                ))}
                {segments(imitationPoints).map((run) => (
                    <polyline
                        key={`imitation-${run[0]?.timeMs}`}
                        data-testid="imitation-pitch"
                        points={path(run).join(" ")}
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
