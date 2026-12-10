import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdvanceSelector from "./advance-selector";

describe("AdvanceSelector", () => {
    it("appelle onChange avec le mode cliqué", () => {
        const onChange = vi.fn();
        render(<AdvanceSelector value="auto" onChange={onChange} />);

        fireEvent.click(screen.getByRole("button", { name: "Manuel" }));

        expect(onChange).toHaveBeenCalledWith("manual");
    });

    it("marque le mode actif comme sélectionné", () => {
        render(<AdvanceSelector value="manual" onChange={() => {}} />);
        expect(screen.getByRole("button", { name: "Manuel" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(screen.getByRole("button", { name: "Automatique" })).toHaveAttribute(
            "aria-pressed",
            "false",
        );
    });

    it("désactive les deux boutons quand disabled", () => {
        render(<AdvanceSelector value="auto" onChange={() => {}} disabled />);
        expect(screen.getByRole("button", { name: "Automatique" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Manuel" })).toBeDisabled();
    });

    it("distingue visuellement le mode actif de l'inactif", () => {
        render(<AdvanceSelector value="manual" onChange={() => {}} />);
        const active = screen.getByRole("button", { name: "Manuel" });
        const inactive = screen.getByRole("button", { name: "Automatique" });
        expect(active.className).not.toBe(inactive.className);
    });
});
