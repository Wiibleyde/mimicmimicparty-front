import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SoundFeatures } from "@/lib/ws/protocol";
import LabPitchChart from "./lab-pitch-chart";

const features = (pitch: (number | null)[], onsets: number[], hopMs: 10 | 20): SoundFeatures => ({
    version: 1,
    sampleRate: 16_000,
    hopMs,
    durationMs: pitch.length * hopMs,
    pitch,
    onsets,
});

describe("LabPitchChart", () => {
    it("breaks contours at unvoiced frames and aligns the imitation on the reference", () => {
        const reference = features([60, 60, null, 62, 62], [0, 30], 10);
        const imitation = features([61, 61, 63, 63], [20, 60], 20);
        render(
            <LabPitchChart
                reference={reference}
                imitation={imitation}
                shiftMs={20}
                shiftSemitones={1}
            />,
        );

        expect(screen.getAllByTestId("reference-pitch")).toHaveLength(2);
        const imitationLine = screen.getByTestId("imitation-pitch");
        const referenceStart = screen.getAllByTestId("reference-pitch")[0];
        const [imitationFirst] = (imitationLine.getAttribute("points") ?? "").split(" ");
        const [referenceFirst] = (referenceStart.getAttribute("points") ?? "").split(" ");
        expect(imitationFirst?.split(",")[1]).toBe(referenceFirst?.split(",")[1]);

        const referenceOnsets = screen.getAllByTestId("reference-onset");
        const imitationOnsets = screen.getAllByTestId("imitation-onset");
        expect(imitationOnsets[0]?.getAttribute("x1")).toBe(referenceOnsets[0]?.getAttribute("x1"));
    });

    it("shows the reference alone before any take", () => {
        render(
            <LabPitchChart
                reference={features([60, 62], [0], 10)}
                imitation={null}
                shiftMs={null}
                shiftSemitones={null}
            />,
        );

        expect(screen.getByTestId("reference-pitch")).toBeInTheDocument();
        expect(screen.queryByTestId("imitation-pitch")).toBeNull();
        expect(screen.queryByTestId("imitation-onset")).toBeNull();
    });
});
