import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundIntermissionScreen from "./round-intermission-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

const defaults = {
    roomCode: "12345",
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
};

describe("RoundIntermissionScreen", () => {
    it("shows the countdown to the next step", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={3} />);

        expect(screen.getByText("Manche 2 / 3")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("montre le bouton Suivant à l'hôte en mode manuel, pas de message d'attente", () => {
        const onNext = vi.fn();
        render(
            <RoundIntermissionScreen {...defaults} secondsLeft={null} hostControls={{ onNext }} />,
        );
        expect(screen.queryByText(/En attente de l'hôte/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("montre 'En attente de l'hôte' à un invité en mode manuel", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={null} hostControls={null} />);
        expect(screen.getByText(/En attente de l'hôte/)).toBeInTheDocument();
    });

    it("montre aussi le bouton Suivant à l'hôte en mode auto, pendant le compte à rebours", () => {
        const onNext = vi.fn();
        render(<RoundIntermissionScreen {...defaults} secondsLeft={5} hostControls={{ onNext }} />);
        expect(screen.getByText("5")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("ne montre pas de bouton Suivant à un invité en mode auto", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={5} hostControls={null} />);
        expect(screen.queryByRole("button", { name: "Suivant" })).not.toBeInTheDocument();
    });

    it("désactive le bouton Suivant après un clic pour éviter de sauter une étape", () => {
        const onNext = vi.fn(() => true);
        render(
            <RoundIntermissionScreen {...defaults} secondsLeft={null} hostControls={{ onNext }} />,
        );
        const button = screen.getByRole("button", { name: "Suivant" });
        fireEvent.click(button);
        fireEvent.click(button);
        expect(onNext).toHaveBeenCalledTimes(1);
        expect(button).toBeDisabled();
    });

    it("Suivant reste cliquable si l'envoi échoue", () => {
        const onNext = vi.fn(() => false);
        render(
            <RoundIntermissionScreen {...defaults} secondsLeft={null} hostControls={{ onNext }} />,
        );
        const button = screen.getByRole("button", { name: "Suivant" });
        fireEvent.click(button);
        fireEvent.click(button);
        expect(onNext).toHaveBeenCalledTimes(2);
        expect(button).not.toBeDisabled();
    });
});
