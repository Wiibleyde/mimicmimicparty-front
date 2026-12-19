import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RoundLoadingScreen from "./round-loading-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const defaults = {
    players: [{ name: "Toi", score: 0 }],
    roundNumber: 1,
    roundTotal: 3,
    status: "loading" as const,
    slow: false,
    readyCount: 1,
    playerCount: 3,
    onRetry: () => {},
};

describe("RoundLoadingScreen", () => {
    it("shows the round and the loading message", () => {
        render(<RoundLoadingScreen {...defaults} />);

        expect(screen.getByText("Manche 1 / 3")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("Tends l'oreille");
        expect(screen.getByText("Chargement du son…")).toBeInTheDocument();
    });

    it("tells the player who loads their chain link alone that it is their turn", () => {
        render(<RoundLoadingScreen {...defaults} status="loaded" solo />);

        expect(screen.getByText(/C'est ton tour/)).toBeInTheDocument();
        expect(screen.queryByText(/joueurs sont prêts/)).not.toBeInTheDocument();
    });

    it("warns when the load is slow", () => {
        render(<RoundLoadingScreen {...defaults} slow />);

        expect(screen.getByText(/Le son met du temps à charger/)).toBeInTheDocument();
    });

    it("shows how many players are ready once the sound is loaded", () => {
        render(<RoundLoadingScreen {...defaults} status="loaded" readyCount={2} />);

        expect(screen.getByText(/2 \/ 3 joueurs sont prêts/)).toBeInTheDocument();
    });

    it("offers to retry a failed load", async () => {
        const onRetry = vi.fn();
        render(<RoundLoadingScreen {...defaults} status="error" onRetry={onRetry} />);

        expect(screen.getByRole("alert")).toHaveTextContent("Le son n'a pas chargé");
        await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
        expect(onRetry).toHaveBeenCalledOnce();
    });
});
