import { describe, expect, it } from "vitest";
import type { SoundFeatures } from "@/lib/ws/protocol";
import {
    CHART_PADDING,
    CHART_WIDTH,
    contour,
    midiRange,
    pitchChartLayout,
    semitoneTicks,
    timeTicks,
} from "./pitch-chart-layout";

const features = (pitch: (number | null)[], onsets: number[], hopMs: 10 | 20): SoundFeatures => ({
    version: 1,
    sampleRate: 16_000,
    hopMs,
    durationMs: pitch.length * hopMs,
    pitch,
    onsets,
});

describe("contour", () => {
    it("shifts times and transposes voiced frames only", () => {
        expect(contour(features([60, null, 62], [], 10), 5, 1)).toEqual([
            { timeMs: -5, midi: 59 },
            { timeMs: 5, midi: null },
            { timeMs: 15, midi: 61 },
        ]);
    });
});

describe("midiRange", () => {
    it("pads the voiced extent by one semitone", () => {
        expect(midiRange(contour(features([60.4, null, 62.2], [], 10), 0, 0))).toEqual([59, 64]);
    });

    it("uses a default range without voiced frame", () => {
        expect(midiRange([])).toEqual([48, 72]);
    });
});

describe("ticks", () => {
    it("picks the smallest time step keeping at most ten ticks", () => {
        expect(timeTicks(0, 2000)).toEqual([0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000]);
        expect(timeTicks(0, 20_000).at(1)).toBe(2000);
    });

    it("starts time ticks at the first multiple after a negative start", () => {
        expect(timeTicks(-300, 1000)[0]).toBe(-250);
    });

    it("picks the smallest semitone step keeping at most eight ticks", () => {
        expect(semitoneTicks(58, 62)).toEqual([58, 59, 60, 61, 62]);
        expect(semitoneTicks(48, 72)).toEqual([48, 51, 54, 57, 60, 63, 66, 69, 72]);
    });
});

describe("pitchChartLayout", () => {
    it("aligns the shifted imitation on the reference", () => {
        const reference = features([60, 60, null, 62, 62], [0, 30], 10);
        const imitation = features([61, 61, 63, 63], [20, 60], 20);

        const layout = pitchChartLayout(reference, imitation, 20, 1);

        expect(layout.referenceRuns).toHaveLength(2);
        expect(layout.imitationRuns).toHaveLength(1);
        expect(layout.imitationOnsets).toEqual([0, 40]);
        const [referenceFirst] = layout.polyline(layout.referenceRuns[0] ?? []).split(" ");
        const [imitationFirst] = layout.polyline(layout.imitationRuns[0] ?? []).split(" ");
        expect(imitationFirst?.split(",")[1]).toBe(referenceFirst?.split(",")[1]);
    });

    it("maps the time span onto the plot width", () => {
        const layout = pitchChartLayout(features([60, 62], [0], 10), null, null, null);

        expect(layout.x(0)).toBe(CHART_PADDING.left);
        expect(layout.x(20)).toBe(CHART_WIDTH - CHART_PADDING.right);
        expect(layout.imitationRuns).toEqual([]);
        expect(layout.imitationOnsets).toEqual([]);
    });
});
