import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RoundLoadingScreen from "./round-loading-screen";

vi.mock("@/components/custom/page-layout", () => ({
    default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

const defaults = {
    roundNumber: 1,
    roundTotal: 3,
    status: "loading" as const,
    slow: false,
    readyCount: 1,
    playerCount: 3,
    onRetry: () => {},
};

describe("RoundLoadingScreen", () => {
    it("shows the round and how many players are ready", () => {
        render(<RoundLoadingScreen {...defaults} />);

        expect(screen.getByText("Manche 1 / 3")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("Chargement du son…");
        expect(screen.getByRole("progressbar", { name: "Joueurs prêts" })).toHaveAttribute(
            "aria-valuenow",
            "1",
        );
        expect(screen.getByText("1 joueur prêt sur 3")).toBeInTheDocument();
    });

    it("hides the ready count when the player loads their chain link alone", () => {
        render(<RoundLoadingScreen {...defaults} status="loaded" solo />);

        expect(screen.getByRole("status")).toHaveTextContent("Son prêt. C'est ton tour !");
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });

    it("warns when the load is slow", () => {
        render(<RoundLoadingScreen {...defaults} slow />);

        expect(screen.getByRole("status")).toHaveTextContent(
            "Le chargement prend plus de temps que prévu",
        );
    });

    it("waits for the other players once the sound is ready", () => {
        render(<RoundLoadingScreen {...defaults} status="loaded" readyCount={2} />);

        expect(screen.getByRole("status")).toHaveTextContent("On attend les autres joueurs");
        expect(screen.getByText("2 joueurs prêts sur 3")).toBeInTheDocument();
    });

    it("offers to retry a failed load", async () => {
        const onRetry = vi.fn();
        render(<RoundLoadingScreen {...defaults} status="error" onRetry={onRetry} />);

        expect(screen.getByRole("alert")).toHaveTextContent("Impossible de charger le son");
        await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
        expect(onRetry).toHaveBeenCalledOnce();
    });
});
