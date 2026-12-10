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

    it("shows that the game is over without a deadline", () => {
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={null}
                gameOver
                hostControls={null}
            />,
        );

        expect(screen.getByText(/Partie terminée/)).toBeInTheDocument();
    });

    it("montre le bouton Suivant à l'hôte en mode manuel, pas 'Partie terminée'", () => {
        const onNext = vi.fn();
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={null}
                gameOver={false}
                hostControls={{ onNext }}
            />,
        );
        expect(screen.queryByText(/Partie terminée/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(onNext).toHaveBeenCalled();
    });

    it("montre 'En attente de l'hôte' à un invité en mode manuel", () => {
        render(
            <RoundIntermissionScreen
                {...defaults}
                secondsLeft={null}
                gameOver={false}
                hostControls={null}
            />,
        );
        expect(screen.getByText(/En attente de l'hôte/)).toBeInTheDocument();
    });
});
