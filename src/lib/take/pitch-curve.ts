import type { SoundFeatures } from "@/lib/ws/protocol";
import type { LivePitchPoint } from "./live-pitch";
import { voicedRuns } from "./voiced-runs";

export type CurvePoint = { x: number; y: number };

export type PitchCurveGeometry = { reference: CurvePoint[][]; voice: CurvePoint[][] };

type GeometryInput = {
    voice: readonly LivePitchPoint[];
    reference: SoundFeatures | null;
    durationMs: number;
    width: number;
    height: number;
};

const MIN_SPAN_SEMITONES = 12;
const MARGIN_SEMITONES = 1;
const VERTICAL_PADDING = 6;

const referencePoints = ({ pitch, hopMs }: SoundFeatures): LivePitchPoint[] =>
    pitch.map((midi, i) => ({ timeMs: i * hopMs, midi }));

function midiRange(points: LivePitchPoint[]): [number, number] {
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    for (const { midi } of points) {
        if (midi === null) continue;
        min = Math.min(min, midi);
        max = Math.max(max, midi);
    }
    if (min > max) return [60 - MIN_SPAN_SEMITONES / 2, 60 + MIN_SPAN_SEMITONES / 2];
    const center = (min + max) / 2;
    const half = Math.max(MIN_SPAN_SEMITONES, max - min + 2 * MARGIN_SEMITONES) / 2;
    return [center - half, center + half];
}

/** Courbes en demi-tons (échelle logarithmique des fréquences), sur toute la durée de la prise. */
export function pitchCurveGeometry({
    voice,
    reference,
    durationMs,
    width,
    height,
}: GeometryInput): PitchCurveGeometry {
    const inTake = (point: LivePitchPoint) => point.timeMs <= durationMs;
    const referenceInTake = reference ? referencePoints(reference).filter(inTake) : [];
    const voiceInTake = voice.filter(inTake);
    const [minMidi, maxMidi] = midiRange([...referenceInTake, ...voiceInTake]);
    const usableHeight = height - 2 * VERTICAL_PADDING;
    const toPoint = ({ timeMs, midi }: LivePitchPoint): CurvePoint => ({
        x: (timeMs / durationMs) * width,
        y: VERTICAL_PADDING + ((maxMidi - (midi ?? 0)) / (maxMidi - minMidi)) * usableHeight,
    });
    return {
        reference: voicedRuns(referenceInTake, toPoint),
        voice: voicedRuns(voiceInTake, toPoint),
    };
}
