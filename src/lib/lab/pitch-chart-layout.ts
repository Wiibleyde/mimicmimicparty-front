import { voicedRuns } from "@/lib/take/voiced-runs";
import type { SoundFeatures } from "@/lib/ws/protocol";

export const CHART_WIDTH = 800;
export const CHART_HEIGHT = 280;
export const CHART_PADDING = { top: 16, right: 16, bottom: 28, left: 40 };

const SEMITONE_MARGIN = 1;
const EMPTY_RANGE: [number, number] = [48, 72];
const TIME_TICK_STEPS_MS = [250, 500, 1000, 2000];
const MAX_TIME_TICKS = 10;
const LARGEST_TIME_TICK_STEP_MS = 2000;
const SEMITONE_TICK_STEPS = [1, 2, 3, 6, 12];
const MAX_SEMITONE_TICKS = 8;
const LARGEST_SEMITONE_TICK_STEP = 12;

export type PitchPoint = { timeMs: number; midi: number | null };

export const contour = (
    { pitch, hopMs }: SoundFeatures,
    shiftMs: number,
    shiftSemitones: number,
): PitchPoint[] =>
    pitch.map((midi, i) => ({
        timeMs: i * hopMs - shiftMs,
        midi: midi === null ? null : midi - shiftSemitones,
    }));

export function midiRange(points: PitchPoint[]): [number, number] {
    const voiced = points.flatMap((point) => (point.midi === null ? [] : [point.midi]));
    if (voiced.length === 0) return EMPTY_RANGE;
    return [
        Math.floor(Math.min(...voiced)) - SEMITONE_MARGIN,
        Math.ceil(Math.max(...voiced)) + SEMITONE_MARGIN,
    ];
}

export function timeTicks(startMs: number, endMs: number): number[] {
    const step =
        TIME_TICK_STEPS_MS.find((candidate) => (endMs - startMs) / candidate <= MAX_TIME_TICKS) ??
        LARGEST_TIME_TICK_STEP_MS;
    const first = Math.ceil(startMs / step);
    return Array.from(
        { length: Math.floor(endMs / step) - first + 1 },
        (_, i) => (first + i) * step,
    );
}

export function semitoneTicks(minMidi: number, maxMidi: number): number[] {
    const step =
        SEMITONE_TICK_STEPS.find(
            (candidate) => (maxMidi - minMidi) / candidate <= MAX_SEMITONE_TICKS,
        ) ?? LARGEST_SEMITONE_TICK_STEP;
    return Array.from(
        { length: Math.floor((maxMidi - minMidi) / step) + 1 },
        (_, i) => minMidi + i * step,
    );
}

/**
 * Géométrie du graphique : l'imitation est recalée comme le score la voit (décalée de `shiftMs`,
 * transposée de `shiftSemitones`), la référence reste en place.
 */
export function pitchChartLayout(
    reference: SoundFeatures,
    imitation: SoundFeatures | null,
    shiftMs: number | null,
    shiftSemitones: number | null,
) {
    const timeShiftMs = shiftMs ?? 0;
    const referencePoints = contour(reference, 0, 0);
    const imitationPoints = imitation ? contour(imitation, timeShiftMs, shiftSemitones ?? 0) : [];
    const endMs = Math.max(
        reference.durationMs,
        ...(imitation ? [imitation.durationMs - timeShiftMs] : []),
    );
    const startMs = Math.min(0, imitationPoints[0]?.timeMs ?? 0);
    const [minMidi, maxMidi] = midiRange([...referencePoints, ...imitationPoints]);
    const { left, right, top, bottom } = CHART_PADDING;

    const x = (timeMs: number) =>
        left + ((timeMs - startMs) / Math.max(1, endMs - startMs)) * (CHART_WIDTH - left - right);
    const y = (midi: number) =>
        top + ((maxMidi - midi) / (maxMidi - minMidi)) * (CHART_HEIGHT - top - bottom);

    return {
        x,
        y,
        referenceRuns: voicedRuns(referencePoints, (point) => point),
        imitationRuns: voicedRuns(imitationPoints, (point) => point),
        imitationOnsets: imitation?.onsets.map((onset) => onset - timeShiftMs) ?? [],
        timeTicks: timeTicks(startMs, endMs),
        semitoneTicks: semitoneTicks(minMidi, maxMidi),
        polyline: (run: PitchPoint[]) =>
            run
                .map((point) => `${x(point.timeMs).toFixed(1)},${y(point.midi ?? 0).toFixed(1)}`)
                .join(" "),
    };
}
