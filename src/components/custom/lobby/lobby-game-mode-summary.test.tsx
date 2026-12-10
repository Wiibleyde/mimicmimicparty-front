import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LobbyGameModeSummary from "./lobby-game-mode-summary";

describe("LobbyGameModeSummary", () => {
    it("shows the guests the mode chosen by the host", () => {
        render(<LobbyGameModeSummary mode="telephone" hostLabel="l'hôte" />);

        expect(screen.getByText("Téléphone arabe")).toBeInTheDocument();
        expect(screen.getByText("3 à 8 joueurs")).toBeInTheDocument();
        expect(screen.getByText("Choisi par l'hôte")).toBeInTheDocument();
    });
});
