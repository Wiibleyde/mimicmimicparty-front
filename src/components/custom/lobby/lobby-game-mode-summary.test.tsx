import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LobbyGameModeSummary from "./lobby-game-mode-summary";

describe("LobbyGameModeSummary", () => {
    it("shows the guests the mode chosen by the host", () => {
        render(<LobbyGameModeSummary mode="telephone" wheel={false} />);

        expect(screen.getByText("Téléphone sans fil")).toBeInTheDocument();
        expect(screen.getByText("3 à 8 joueurs")).toBeInTheDocument();
        expect(screen.getByText("Choisi par l'hôte")).toBeInTheDocument();
    });

    it("tells the guests whether the wheel is part of the game", () => {
        const { rerender } = render(<LobbyGameModeSummary mode="classic" wheel />);
        expect(screen.getByText(/Avec la roue des sabotages/)).toBeInTheDocument();

        rerender(<LobbyGameModeSummary mode="classic" wheel={false} />);
        expect(screen.getByText("Sans la roue des sabotages.")).toBeInTheDocument();
    });
});
