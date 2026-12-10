import { describe, expect, it } from "vitest";
import { buildReferenceTimeline, takeProgress } from "./reference-timeline";

const bufferOf = (seconds: number, sampleRate = 100) =>
    ({
        duration: seconds,
        getChannelData: () => new Float32Array(seconds * sampleRate).fill(0.5),
    }) as unknown as AudioBuffer;

describe("takeProgress", () => {
    it("starts at 0 and reaches 1 at maxSeconds", () => {
        expect(takeProgress(0, 5)).toBe(0);
        expect(takeProgress(2.5, 5)).toBe(0.5);
        expect(takeProgress(5, 5)).toBe(1);
    });

    it("stays within 0 and 1", () => {
        expect(takeProgress(-1, 5)).toBe(0);
        expect(takeProgress(9, 5)).toBe(1);
    });

    it("is 0 without a duration", () => {
        expect(takeProgress(2, 0)).toBe(0);
    });
});

describe("buildReferenceTimeline", () => {
    it("covers the whole axis when the sound lasts maxSeconds", () => {
        const timeline = buildReferenceTimeline(bufferOf(5), [0, 2500], 5, 40);

        expect(timeline?.peaks).toHaveLength(40);
        expect(timeline?.onsets).toEqual([0, 0.5]);
    });

    it("covers only the matching part of the axis for a shorter sound", () => {
        const timeline = buildReferenceTimeline(bufferOf(2), [1000], 5, 40);

        expect(timeline?.peaks).toHaveLength(16);
        expect(timeline?.onsets).toEqual([0.2]);
    });

    it("squeezes a longer sound onto the axis", () => {
        const timeline = buildReferenceTimeline(bufferOf(10), [5000], 5, 40);

        expect(timeline?.peaks).toHaveLength(40);
        expect(timeline?.onsets).toEqual([0.5]);
    });

    it("has no timeline for an empty sound", () => {
        expect(buildReferenceTimeline(bufferOf(0), [], 5, 40)).toBeNull();
    });
});
