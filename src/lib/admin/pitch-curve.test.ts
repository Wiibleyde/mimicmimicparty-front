import { describe, expect, it } from "vitest";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { CURVE_HEIGHT, CURVE_WIDTH, pitchCurvePath } from "./pitch-curve";

const features = (pitch: (number | null)[]): SoundFeatures => ({
    version: 1,
    sampleRate: 16000,
    hopMs: 10,
    durationMs: pitch.length * 10,
    pitch,
    onsets: [],
});

describe("pitchCurvePath", () => {
    it("renvoie un chemin vide sans trame voisée", () => {
        expect(pitchCurvePath(features([null, null]))).toBe("");
    });

    it("saute les trames non voisées et couvre toute la largeur", () => {
        const path = pitchCurvePath(features([60, null, 62]));
        expect(path).toBe(`M0.0 ${CURVE_HEIGHT.toFixed(1)} L${CURVE_WIDTH.toFixed(1)} 0.0`);
    });
});
