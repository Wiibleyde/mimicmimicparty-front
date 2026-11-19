import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SpectatorScreen from "./spectator-screen";

const defaults = {
    playerName: "Inès",
    playerColor: "chart-2" as const,
    levels: [0.2, 0.8, 0.5, 1],
    progress: 0.5,
};

describe("SpectatorScreen", () => {
    it("announces who is taking their turn", () => {
        render(<SpectatorScreen {...defaults} />);

        expect(screen.getByRole("heading", { name: "Inès se lance…" })).toBeInTheDocument();
    });

    it("shows the live take progress", () => {
        render(<SpectatorScreen {...defaults} />);

        expect(screen.getByRole("progressbar", { name: "Prise en cours" })).toHaveAttribute(
            "aria-valuenow",
            "50",
        );
    });

    it("shows the active sabotage", () => {
        render(<SpectatorScreen {...defaults} sabotage="Découpé" />);

        expect(screen.getByText("Sabotage actif : Découpé")).toBeInTheDocument();
        expect(screen.getByText(/avec son sabotage/)).toBeInTheDocument();
    });

    it("hides the sabotage badge when there is none", () => {
        render(<SpectatorScreen {...defaults} />);

        expect(screen.queryByText(/Sabotage actif/)).not.toBeInTheDocument();
        expect(screen.queryByText(/avec son sabotage/)).not.toBeInTheDocument();
    });
});
