import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RoundIntermissionScreen from "./round-intermission-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const defaults = {
    roundNumber: 2,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
};

describe("RoundIntermissionScreen", () => {
    it("shows the countdown to the next step", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={3} />);

        expect(screen.getByText("Manche 2 / 3")).toBeInTheDocument();
        expect(screen.getByText("Manche suivante dans 3 s")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("Classement après la manche 2");
    });

    it("montre le bouton de la manche suivante à l'hôte en mode manuel, pas de message d'attente", () => {
        const onNext = vi.fn();
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={null}
                hostControls={{ onNext, advancing: false }}
            />,
        );
        expect(screen.queryByText(/L'hôte passe à la suite/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Manche suivante" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("montre 'En attente de l'hôte' à un invité en mode manuel", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={null} hostControls={null} />);
        expect(screen.getByText(/L'hôte passe à la suite/)).toBeInTheDocument();
    });

    it("montre aussi le bouton de la manche suivante à l'hôte en mode auto, pendant le compte à rebours", () => {
        const onNext = vi.fn();
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={5}
                hostControls={{ onNext, advancing: false }}
            />,
        );
        expect(screen.getByText("Manche suivante dans 5 s")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Manche suivante" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("ne montre pas de bouton Manche suivante à un invité en mode auto", () => {
        render(<RoundIntermissionScreen {...defaults} secondsLeft={5} hostControls={null} />);
        expect(screen.queryByRole("button", { name: "Manche suivante" })).not.toBeInTheDocument();
    });

    it("désactive le bouton de la manche suivante tant que l'étape suivante n'est pas arrivée", () => {
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={null}
                hostControls={{ onNext: vi.fn(), advancing: true }}
            />,
        );
        expect(screen.getByRole("button", { name: "Manche suivante" })).toBeDisabled();
    });
});
