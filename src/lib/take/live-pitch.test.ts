import { describe, expect, it } from "vitest";
import { createLivePitchTrack } from "./live-pitch";

const SAMPLE_RATE = 48_000;
const CHUNK = 2048;

function tone(frequency: number, chunks: number, octaveJumpAt: number[] = []): Float32Array[] {
    const samples = Float32Array.from(
        { length: chunks * CHUNK },
        (_, i) => 0.4 * Math.sin((2 * Math.PI * frequency * i) / SAMPLE_RATE),
    );
    for (const chunk of octaveJumpAt) {
        for (let i = chunk * CHUNK; i < (chunk + 1) * CHUNK; i++) {
            samples[i] = 0.4 * Math.sin((2 * Math.PI * frequency * 2 * i) / SAMPLE_RATE);
        }
    }
    return Array.from({ length: chunks }, (_, i) => samples.subarray(i * CHUNK, (i + 1) * CHUNK));
}

const midi = (frequency: number) => 69 + 12 * Math.log2(frequency / 440);

describe("createLivePitchTrack", () => {
    it("gives one point per chunk, timed from the first sample", () => {
        const track = createLivePitchTrack();
        for (const chunk of tone(220, 10)) track.push(chunk, SAMPLE_RATE);

        const points = track.points();
        expect(points).toHaveLength(10);
        expect(points[0]?.timeMs).toBeCloseTo((CHUNK / SAMPLE_RATE) * 1000);
        expect(points[9]?.timeMs).toBeCloseTo(((10 * CHUNK) / SAMPLE_RATE) * 1000);
        for (const point of points.slice(2)) {
            expect(Math.abs((point.midi ?? 0) - midi(220))).toBeLessThan(0.1);
        }
    });

    it.each([100, 440, 880])("tracks a %d Hz voice from the second chunk on", (frequency) => {
        const track = createLivePitchTrack();
        for (const chunk of tone(frequency, 8)) track.push(chunk, SAMPLE_RATE);

        for (const point of track.points().slice(1)) {
            expect(Math.abs((point.midi ?? 0) - midi(frequency))).toBeLessThan(0.1);
        }
    });

    it("smooths an isolated octave jump", () => {
        const track = createLivePitchTrack();
        for (const chunk of tone(220, 12, [6])) track.push(chunk, SAMPLE_RATE);

        for (const point of track.points().slice(2)) {
            expect(Math.abs((point.midi ?? 0) - midi(220))).toBeLessThan(0.5);
        }
    });

    it("leaves a gap on silence", () => {
        const track = createLivePitchTrack();
        for (const chunk of tone(220, 4)) track.push(chunk, SAMPLE_RATE);
        for (let i = 0; i < 4; i++) track.push(new Float32Array(CHUNK), SAMPLE_RATE);

        expect(
            track
                .points()
                .slice(-2)
                .map((point) => point.midi),
        ).toEqual([null, null]);
    });

    it("treats a faint sound as silence, relative to the loudest moment of the take", () => {
        const track = createLivePitchTrack();
        for (const chunk of tone(220, 3)) track.push(chunk, SAMPLE_RATE);
        for (const chunk of tone(330, 3)) {
            track.push(
                chunk.map((value) => value * 0.02),
                SAMPLE_RATE,
            );
        }

        expect(
            track
                .points()
                .slice(-3)
                .map((point) => point.midi),
        ).toEqual([null, null, null]);
    });

    it("analyses the whole chunk when the audio context runs at 16 kHz", () => {
        const track = createLivePitchTrack();
        const sampleRate = 16_000;
        const chunk = Float32Array.from({ length: CHUNK }, (_, i) => {
            const frequency = i < 0.7 * CHUNK ? 220 : 330;
            return 0.4 * Math.sin((2 * Math.PI * frequency * i) / sampleRate);
        });

        track.push(chunk, sampleRate);

        expect(track.points()[0]?.timeMs).toBeCloseTo((CHUNK / sampleRate) * 1000);
        expect(Math.abs((track.points()[0]?.midi ?? 0) - midi(220))).toBeLessThan(0.1);
    });
});
