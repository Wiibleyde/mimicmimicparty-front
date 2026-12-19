import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { FinalRankingPlayer } from "@/lib/lobby/final-ranking";
import FinalRankingScreen from "./final-ranking-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const player = (
    id: string,
    rank: number,
    total: number,
    overrides: Partial<FinalRankingPlayer> = {},
): FinalRankingPlayer => ({
    id,
    nickname: id,
    color: "chart-1",
    total,
    rank,
    isSelf: false,
    ...overrides,
});

const defaults = {
    hostName: "Nina",
    isHost: true,
    replaying: false,
    error: null,
    onPlayAgain: () => {},
};

describe("FinalRankingScreen", () => {
    it("announces the winner and shows the top three on the podium", () => {
        render(
            <FinalRankingScreen
                {...defaults}
                players={[
                    player("Léa", 1, 2860),
                    player("Tom", 2, 2310),
                    player("Inès", 3, 1980),
                    player("Max", 4, 900),
                ]}
            />,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Léa gagne la partie !");
        const podium = within(screen.getByRole("list", { name: "Podium" }));
        expect(podium.getAllByRole("listitem")).toHaveLength(3);
        expect(podium.getByText("2 860 pts")).toBeInTheDocument();
        const rest = within(screen.getByRole("list", { name: "Suite du classement" }));
        expect(rest.getByText("Max")).toBeInTheDocument();
    });

    it("shows each title next to its player, revealed one after the other", () => {
        render(
            <FinalRankingScreen
                {...defaults}
                players={[
                    player("Léa", 1, 2860, { title: "most_accurate" }),
                    player("Tom", 2, 2310),
                    player("Inès", 3, 1980),
                    player("Max", 4, 900, { title: "latest" }),
                ]}
            />,
        );

        const podium = within(screen.getByRole("list", { name: "Podium" }));
        const rest = within(screen.getByRole("list", { name: "Suite du classement" }));
        const first = rest.getByText("Le plus en retard");
        const last = podium.getByText("Le plus juste");
        expect(Number.parseInt(first.style.animationDelay, 10)).toBeLessThan(
            Number.parseInt(last.style.animationDelay, 10),
        );
        expect(last).toHaveClass("motion-reduce:animate-none");
        expect(screen.getByRole("button", { name: "Copier le récap" })).toBeInTheDocument();
    });

    it("names every winner on a tie", () => {
        render(
            <FinalRankingScreen
                {...defaults}
                players={[player("Léa", 1, 2000), player("Tom", 1, 2000), player("Inès", 3, 10)]}
            />,
        );

        expect(screen.getByRole("status")).toHaveTextContent(
            "Égalité ! Léa et Tom gagnent la partie !",
        );
        const podium = within(screen.getByRole("list", { name: "Podium" }));
        expect(podium.getAllByText("1")).toHaveLength(2);
        expect(podium.getByText("3")).toBeInTheDocument();
    });

    it("waits for the leaderboard without a podium", () => {
        render(<FinalRankingScreen {...defaults} players={[]} />);

        expect(screen.getByRole("status")).toHaveTextContent("Partie terminée !");
        expect(screen.queryByRole("list", { name: "Podium" })).not.toBeInTheDocument();
    });

    it("congratulates the current player when they win", () => {
        render(
            <FinalRankingScreen
                {...defaults}
                players={[player("Léa", 1, 2000, { isSelf: true }), player("Tom", 2, 10)]}
            />,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Tu gagnes la partie !");
        expect(screen.getByText("Léa (toi)")).toBeInTheDocument();
    });

    it("lets the host play again", async () => {
        const onPlayAgain = vi.fn();
        render(
            <FinalRankingScreen
                {...defaults}
                onPlayAgain={onPlayAgain}
                players={[player("Léa", 1, 10)]}
            />,
        );

        await userEvent.click(screen.getByRole("button", { name: "Rejouer" }));

        expect(onPlayAgain).toHaveBeenCalledOnce();
    });

    it("locks the button and shows the error while going back to the lobby", () => {
        render(
            <FinalRankingScreen
                {...defaults}
                replaying
                error="La partie n'est plus terminée."
                players={[player("Léa", 1, 10)]}
            />,
        );

        expect(screen.getByRole("button", { name: "Retour au lobby…" })).toBeDisabled();
        expect(screen.getByText("La partie n'est plus terminée.")).toBeInTheDocument();
    });

    it("names the host to the guests instead of offering to replay", () => {
        render(
            <FinalRankingScreen {...defaults} isHost={false} players={[player("Léa", 1, 10)]} />,
        );

        expect(screen.queryByRole("button", { name: "Rejouer" })).not.toBeInTheDocument();
        expect(screen.getByText("Nina peut relancer une partie.")).toBeInTheDocument();
    });

    it("has a single replay button for the host", () => {
        render(<FinalRankingScreen {...defaults} players={[player("Léa", 1, 10)]} />);

        expect(screen.getAllByRole("button", { name: /Rejouer|Retour au lobby/ })).toHaveLength(1);
        expect(screen.queryByText(/peut relancer une partie/)).not.toBeInTheDocument();
    });
});
