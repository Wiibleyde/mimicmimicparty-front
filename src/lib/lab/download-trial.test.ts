import { describe, expect, it } from "vitest";
import { trialFileName } from "./download-trial";
import { DEFAULT_LAB_PARAMS, type LabTrial } from "./trial";

const trial = {
    version: 1,
    recordedAt: "2026-11-19T12:00:00.000Z",
    sound: { id: "sound-1", name: "Bruh" },
    params: DEFAULT_LAB_PARAMS,
} as LabTrial;

describe("trialFileName", () => {
    it("names the file after the sound and replaces colons of the date", () => {
        expect(trialFileName(trial)).toBe("essai-Bruh-2026-11-19T12-00-00.000Z.json");
    });
});
