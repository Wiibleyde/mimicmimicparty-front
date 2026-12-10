import { describe, expect, it } from "vitest";
import { sabotageSamples } from "./sabotage";

const SAMPLE_RATE = 1_000;

const sine = (seconds: number, hz: number, amplitude = 0.5) =>
    Float32Array.from(
        { length: seconds * SAMPLE_RATE },
        (_, i) => amplitude * Math.sin((2 * Math.PI * hz * i) / SAMPLE_RATE),
    );

const peak = (samples: Float32Array) =>
    samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);

const zeroCrossings = (samples: Float32Array) =>
    samples.reduce(
        (count, sample, i) =>
            count + (i > 0 && Math.sign(sample) !== Math.sign(samples[i - 1] ?? 0) ? 1 : 0),
        0,
    );

describe("sabotageSamples", () => {
    it("keeps the length of the sound for every sabotage", () => {
        const samples = sine(2, 20);
        for (const rule of ["saturated", "echo", "transposed", "chopped", "fart"] as const) {
            const out = sabotageSamples(rule, samples, SAMPLE_RATE);
            expect(out).toHaveLength(samples.length);
            expect(peak(out)).toBeLessThanOrEqual(1);
        }
    });

    it("returns the same samples for a score rule", () => {
        const samples = sine(1, 20);
        expect(sabotageSamples("double", samples, SAMPLE_RATE)).toBe(samples);
    });

    it("saturates quiet samples up to full scale", () => {
        const out = sabotageSamples("saturated", sine(1, 5, 0.3), SAMPLE_RATE);
        expect(peak(out)).toBeGreaterThan(0.95);
    });

    it("lets the sound ring after it stops with the echo", () => {
        const samples = Float32Array.from({ length: 2 * SAMPLE_RATE }, (_, i) =>
            i < 100 ? 0.5 : 0,
        );
        const out = sabotageSamples("echo", samples, SAMPLE_RATE);
        expect(peak(out.subarray(220, 320))).toBeGreaterThan(0.2);
    });

    it("raises the pitch without changing the duration", () => {
        const rate = 8_000;
        const samples = Float32Array.from({ length: rate }, (_, i) =>
            Math.sin((2 * Math.PI * 200 * i) / rate),
        );
        const out = sabotageSamples("transposed", samples, rate);
        expect(out).toHaveLength(samples.length);
        expect(zeroCrossings(out)).toBeGreaterThan(zeroCrossings(samples) * 1.3);
    });

    it("mutes part of every period when chopped", () => {
        const samples = Float32Array.from({ length: SAMPLE_RATE }, () => 0.5);
        const out = sabotageSamples("chopped", samples, SAMPLE_RATE);
        expect(out[100]).toBeCloseTo(0.5);
        expect(out[250]).toBe(0);
    });

    it("adds a low buzz over a silent sound", () => {
        const out = sabotageSamples("fart", new Float32Array(2 * SAMPLE_RATE), SAMPLE_RATE);
        expect(peak(out.subarray(400, 850))).toBeGreaterThan(0.3);
        expect(peak(out.subarray(0, 390))).toBe(0);
    });
});
