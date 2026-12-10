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
