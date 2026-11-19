import { describe, expect, it } from "vitest";
import { peaksFromBuffer } from "./audio-peaks";

function fakeBuffer(samples: number[]) {
    return {
        getChannelData: () => new Float32Array(samples),
    } as unknown as AudioBuffer;
}

describe("peaksFromBuffer", () => {
    it("normalizes the highest peak to 1", () => {
        const peaks = peaksFromBuffer(fakeBuffer([0.1, -0.2, 0.5, -1, 0.3, -0.1]), 3);

        expect(peaks).toHaveLength(3);
        expect(Math.max(...peaks)).toBe(1);
        peaks.forEach((value) => {
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThanOrEqual(1);
        });
    });

    it("returns zeros for silence", () => {
        expect(peaksFromBuffer(fakeBuffer([0, 0, 0, 0]), 2)).toEqual([0, 0]);
    });
});
