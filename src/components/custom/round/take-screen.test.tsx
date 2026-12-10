import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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
