import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RoomPlayer } from "@/lib/ws/protocol";
import FunnyVoteScreen from "./funny-vote-screen";

vi.mock("@/components/custom/page-layout", () => import("@/test/fake-page-layout"));
vi.mock("@/components/custom/leave-button", async () => ({
    default: (await import("@/test/fake-page-layout")).FakeLeaveButton,
}));

const candidate = (id: string): RoomPlayer => ({
    id,
    nickname: id,
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected: true,
});

const defaults = {
    roundNumber: 3,
    roundTotal: 3,
    players: [{ name: "Toi", score: 0 }],
    candidates: [candidate("Ana"), candidate("Bob")],
    choiceId: null,
    secondsLeft: 12,
    onPick: vi.fn(),
    hostControls: null,
};

describe("FunnyVoteScreen", () => {
    it("lists the candidates and the time left", () => {
        render(<FunnyVoteScreen {...defaults} />);

        const names = screen.getAllByRole("button", { pressed: false }).map((b) => b.textContent);
        expect(names).toEqual(["AAna", "BBob"]);
        expect(screen.getByText("Fin de la partie dans 12 s")).toBeInTheDocument();
    });

    it("sends the picked player and shows the current choice", () => {
        const onPick = vi.fn();
        const { rerender } = render(<FunnyVoteScreen {...defaults} onPick={onPick} />);
        fireEvent.click(screen.getByRole("button", { name: /Ana/ }));
        expect(onPick).toHaveBeenCalledWith("Ana");

        rerender(<FunnyVoteScreen {...defaults} onPick={onPick} choiceId="Ana" />);
        expect(screen.getByRole("button", { name: /Ana/ })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByText(/Tu as voté pour Ana/)).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Bob/ }));
        expect(onPick).toHaveBeenLastCalledWith("Bob");
    });

    it("shows no choice once it is cleared after a refusal", () => {
        render(<FunnyVoteScreen {...defaults} choiceId={null} />);

        expect(screen.getByText(/Choisis un joueur/)).toBeInTheDocument();
    });

    it("gives the host the button that ends the vote only", () => {
        const onNext = vi.fn();
        const { rerender } = render(<FunnyVoteScreen {...defaults} />);
        expect(screen.queryByRole("button", { name: "Terminer le vote" })).not.toBeInTheDocument();

        rerender(<FunnyVoteScreen {...defaults} hostControls={{ onNext, advancing: false }} />);
        fireEvent.click(screen.getByRole("button", { name: "Terminer le vote" }));
        expect(onNext).toHaveBeenCalled();
    });
});
