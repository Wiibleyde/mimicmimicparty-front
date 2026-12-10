import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReferenceTimeline } from "@/lib/take/reference-timeline";
import TakeScreen from "./take-screen";

const renderCountdown = (onStop = vi.fn()) =>
    render(
        <TakeScreen
            status="countdown"
            countdown={2}
            elapsedSeconds={0}
            maxSeconds={5}
            levels={[]}
            onStart={vi.fn()}
            onStop={onStop}
        />,
    );

describe("TakeScreen countdown", () => {
    it("announces the current digit to screen readers", () => {
        renderCountdown();

        expect(screen.getByRole("status")).toHaveTextContent("2");
    });

    it("lets the player cancel with the take button", () => {
        const onStop = vi.fn();
        renderCountdown(onStop);

        fireEvent.click(screen.getByRole("button", { name: "Annuler le compte à rebours" }));

        expect(onStop).toHaveBeenCalledOnce();
    });
});

describe("TakeScreen after the deadline", () => {
    const renderDone = (elapsedSeconds: number) =>
        render(
            <TakeScreen
                status="done"
                elapsedSeconds={elapsedSeconds}
                maxSeconds={5}
                levels={[]}
                onStart={vi.fn()}
                onStop={vi.fn()}
            />,
        );

    it("says the time is up when nothing was recorded", () => {
        renderDone(0);

        expect(screen.getByRole("status")).toHaveTextContent("Temps écoulé");
        expect(screen.getByRole("button", { name: "Temps écoulé" })).toBeDisabled();
    });

    it("says the take is over when something was recorded", () => {
        renderDone(2);

        expect(screen.getByRole("status")).toHaveTextContent("Prise terminée");
    });
});

describe("TakeScreen recording start", () => {
    it("announces that recording has started", () => {
        render(
            <TakeScreen
                status="recording"
                elapsedSeconds={0}
                maxSeconds={5}
                levels={[]}
                onStart={vi.fn()}
                onStop={vi.fn()}
            />,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Enregistrement en cours");
    });
});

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
        renderRecording({ peaks: [1, 0.5], slotCount: 4, onsets: [0] });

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
