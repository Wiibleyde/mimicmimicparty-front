import { describe, expect, it } from "vitest";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { pitchCurveGeometry } from "./pitch-curve";

const reference: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 100,
    pitch: [60, 60, null, 72, 72],
    onsets: [0],
};

describe("pitchCurveGeometry", () => {
    it("places both curves on the same time and semitone scale, split on gaps", () => {
        const geometry = pitchCurveGeometry({
            voice: [
                { timeMs: 0, midi: 60 },
                { timeMs: 50, midi: null },
                { timeMs: 100, midi: 72 },
            ],
            reference,
            durationMs: 100,
            width: 200,
            height: 112,
        });

        expect(geometry.reference).toHaveLength(2);
        expect(geometry.voice).toHaveLength(2);
        const [low] = geometry.voice[0] ?? [];
        const [high] = geometry.voice[1] ?? [];
        expect(low).toEqual(geometry.reference[0]?.[0]);
        expect(high?.x).toBe(200);
        expect(high?.y).toBeLessThan(low?.y ?? 0);
    });

    it("drops what falls after the end of the take", () => {
        const geometry = pitchCurveGeometry({
            voice: [{ timeMs: 150, midi: 60 }],
            reference,
            durationMs: 40,
            width: 200,
            height: 112,
        });

        expect(geometry.voice).toEqual([]);
        expect(geometry.reference.flat().every((point) => point.x <= 200)).toBe(true);
    });

    it("keeps at least an octave of range around a flat voice", () => {
        const geometry = pitchCurveGeometry({
            voice: [
                { timeMs: 0, midi: 60 },
                { timeMs: 100, midi: 60.5 },
            ],
            reference: null,
            durationMs: 100,
            width: 200,
            height: 112,
        });

        const [start, end] = geometry.voice[0] ?? [];
        expect(Math.abs((start?.y ?? 0) - (end?.y ?? 0))).toBeLessThan(5);
    });
});
