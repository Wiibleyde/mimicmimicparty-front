import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LobbyGameModeSummary from "./lobby-game-mode-summary";

describe("LobbyGameModeSummary", () => {
    it("shows the mode chosen by the host", () => {
        render(<LobbyGameModeSummary mode="mystery" hostLabel="l'hôte" />);

        expect(screen.getByText("Son mystère")).toBeInTheDocument();
        expect(screen.getByText("Choisi par l'hôte")).toBeInTheDocument();
    });
});
