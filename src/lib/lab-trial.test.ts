import { describe, expect, it } from "vitest";
import type { SoundFeatures } from "@/lib/ws/protocol";
import {
    DEFAULT_LAB_PARAMS,
    InvalidLabTrialError,
    labTrial,
    parseLabTrial,
    scoreLabTrial,
} from "./lab-trial";

function features(notes: number[], onsets: number[]): SoundFeatures {
    const pitch = notes.flatMap((note) => Array.from({ length: 20 }, () => note));
    return {
        version: 1,
        sampleRate: 16_000,
        hopMs: 10,
        durationMs: pitch.length * 10,
        pitch,
        onsets,
    };
}

const reference = features([60, 62, 64, 65, 67], [0, 200, 400, 600, 800]);
const imitation = features([60, 62, 65, 65, 67], [0, 260, 400, 660, 800]);

describe("scoreLabTrial", () => {
    it("matches the game score with the game settings", () => {
        const { take, pitch, rhythm } = scoreLabTrial(reference, imitation, DEFAULT_LAB_PARAMS);

        expect(take.pitch).toBe(pitch?.score);
        expect(take.rhythm).toBe(rhythm?.score);
        expect(take.total).toBe(Math.round(0.7 * (pitch?.score ?? 0) + 0.3 * (rhythm?.score ?? 0)));
    });

    it("scores lower with stricter settings", () => {
        const lenient = scoreLabTrial(reference, imitation, DEFAULT_LAB_PARAMS).take;
        const strict = scoreLabTrial(reference, imitation, {
            ...DEFAULT_LAB_PARAMS,
            maxErrorSemitones: 0.5,
            toleranceMs: 30,
        }).take;

        expect(strict.pitch).toBeLessThan(lenient.pitch ?? 0);
        expect(strict.rhythm).toBeLessThan(lenient.rhythm ?? 0);
    });
});

describe("lab trial export", () => {
    const sound = { id: "0b7e2429-9b5b-4844-83a1-ec353260dce0", name: "Chat" };
    const params = { ...DEFAULT_LAB_PARAMS, toleranceMs: 60 };

    it("exports what is needed to replay the score", () => {
        const trial = labTrial(
            sound,
            reference,
            imitation,
            params,
            new Date("2026-11-19T12:00:00Z"),
        );

        expect(trial).toMatchObject({
            version: 1,
            recordedAt: "2026-11-19T12:00:00.000Z",
            sound,
            params,
            reference,
            imitation,
        });
        expect(scoreLabTrial(trial.reference, trial.imitation, trial.params).take).toEqual(
            trial.score,
        );
    });

    it("reads an exported trial back", () => {
        const trial = labTrial(sound, reference, imitation, params, new Date());

        expect(parseLabTrial(JSON.stringify(trial))).toEqual(trial);
    });

    it.each([
        ["not JSON", "{"],
        ["another version", JSON.stringify({ version: 2 })],
        [
            "missing features",
            JSON.stringify({ version: 1, sound, params, reference, imitation: { pitch: [] } }),
        ],
        ["missing params", JSON.stringify({ version: 1, sound, reference, imitation })],
        ...(
            [
                ["a zero rhythm tolerance", { ...params, toleranceMs: 0 }],
                ["a negative melody slope", { ...params, maxErrorSemitones: -1 }],
                ["a clarity threshold of 1", { ...params, yinThreshold: 1 }],
            ] as const
        ).map(([label, invalid]) => [
            label,
            JSON.stringify({ version: 1, sound, params: invalid, reference, imitation }),
        ]),
        [
            "a zero hop",
            JSON.stringify({
                version: 1,
                sound,
                params,
                reference: { ...reference, hopMs: 0 },
                imitation,
            }),
        ],
    ])("refuses %s", (_, text) => {
        expect(() => parseLabTrial(text)).toThrow(InvalidLabTrialError);
    });
});
