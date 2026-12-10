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
        expect(timeline?.slotCount).toBe(40);
        expect(timeline?.onsets).toEqual([0, 0.5]);
    });

    it("covers only the matching part of the axis for a shorter sound", () => {
        const timeline = buildReferenceTimeline(bufferOf(2), [1000], 5, 40);

        expect(timeline?.peaks).toHaveLength(16);
        expect(timeline?.onsets).toEqual([0.2]);
    });

    it("cuts a longer sound at maxSeconds without moving its attacks", () => {
        const timeline = buildReferenceTimeline(bufferOf(10), [2500, 5000, 7500], 5, 40);

        expect(timeline?.peaks).toHaveLength(40);
        expect(timeline?.onsets).toEqual([0.5, 1]);
    });

    it("keeps the first seconds of a longer sound at the same scale as the axis", () => {
        const samples = new Float32Array(1000);
        samples.fill(0.1, 0, 500);
        samples.fill(1, 500);
        const buffer = { duration: 10, getChannelData: () => samples } as unknown as AudioBuffer;

        const timeline = buildReferenceTimeline(buffer, [], 5, 4);

        expect(timeline?.peaks).toHaveLength(4);
        for (const peak of timeline?.peaks ?? []) expect(peak).toBeCloseTo(0.1, 5);
    });

    it("has no timeline for an empty sound", () => {
        expect(buildReferenceTimeline(bufferOf(0), [], 5, 40)).toBeNull();
    });
});
