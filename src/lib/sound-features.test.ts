import { describe, expect, it } from "vitest";
import { featureSignals } from "@/test/feature-signals";
import backFeatures from "@/test/fixtures/sound-features.json";
import { extractFeatures } from "./sound-features";

describe("extractFeatures", () => {
    it.each(featureSignals())("matches the back extraction for $name", (signal) => {
        expect(extractFeatures(signal.samples, signal.sampleRate)).toEqual(
            backFeatures[signal.name as keyof typeof backFeatures],
        );
    });

    it("finds no pitch and no onset in silence", () => {
        const features = extractFeatures(new Float32Array(48_000), 48_000);
        expect(features.pitch.every((value) => value === null)).toBe(true);
        expect(features.onsets).toEqual([]);
        expect(features.durationMs).toBe(1000);
    });

    it("rejects an unsupported sample rate", () => {
        expect(() => extractFeatures(new Float32Array(10), 4_000)).toThrow(RangeError);
    });
});
