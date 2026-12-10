import type { SoundFeatures } from "@/lib/ws/protocol";

export const CURVE_WIDTH = 240;
export const CURVE_HEIGHT = 56;

const FLAT_RANGE_SEMITONES = 1;

export function pitchCurvePath(features: SoundFeatures): string {
    const voiced = features.pitch.flatMap((value, index) =>
        value === null ? [] : [{ value, index }],
    );
    if (voiced.length === 0) return "";
    const low = Math.min(...voiced.map((point) => point.value));
    const high = Math.max(...voiced.map((point) => point.value));
    const range = Math.max(high - low, FLAT_RANGE_SEMITONES);
    const last = Math.max(features.pitch.length - 1, 1);
    return voiced
        .map(({ value, index }, position) => {
            const x = (index / last) * CURVE_WIDTH;
            const y = CURVE_HEIGHT - ((value - low) / range) * CURVE_HEIGHT;
            return `${position === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(" ");
}
