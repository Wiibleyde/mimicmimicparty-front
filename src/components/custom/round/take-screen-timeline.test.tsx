import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReferenceTimeline } from "@/lib/take/reference-timeline";
import TakeScreen from "./take-screen";

const renderRecording = (referenceTimeline?: ReferenceTimeline | null) =>
    render(
        <TakeScreen
            status="recording"
            elapsedSeconds={2}
            maxSeconds={5}
            levels={[0.3, 0.6]}
            onStart={vi.fn()}
            onStop={vi.fn()}
            referenceTimeline={referenceTimeline}
        />,
    );

describe("TakeScreen reference timeline", () => {
    it("shows the position in the original sound when it is loaded", () => {
        renderRecording({ peaks: [1, 0.5], onsets: [0] });

        expect(
            screen.getByRole("region", { name: "Position dans le son original" }),
        ).toBeInTheDocument();
        expect(screen.getByRole("progressbar", { name: "Progression de la prise" })).toBeVisible();
    });

    it("falls back to the voice waveform without a loaded sound", () => {
        renderRecording(null);

        expect(screen.queryByRole("region", { name: "Position dans le son original" })).toBeNull();
        expect(screen.getAllByRole("progressbar")).toHaveLength(2);
    });
});
