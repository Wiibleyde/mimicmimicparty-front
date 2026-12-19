import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PhaseRound, PhaseVote, RoomPlayer } from "@/lib/ws/protocol";
import WatchVote from "./watch-vote";

const round = { id: "r1" } as PhaseRound;
const roomState = {
    hostId: "a",
    players: [
        { id: "a", nickname: "Alice", color: "chart-1" },
        { id: "b", nickname: "Bob", color: "chart-2" },
    ] as RoomPlayer[],
};
const vote: PhaseVote = {
    status: "open",
    candidates: [
        { playerId: "a", takeUrl: "/a.mp3" },
        { playerId: "b", takeUrl: null },
    ],
    counts: { a: 1, b: 3 },
    winnerIds: [],
};

describe("WatchVote", () => {
    it("lets the spectator listen, vote, then change the recorded vote", async () => {
        const send = vi.fn().mockReturnValue(true);
        const props = { round, vote, roomState, send };
        const { rerender } = render(<WatchVote {...props} votedId={null} />);
        expect(
            screen.getByRole("button", { name: "Écouter : Imitation de Alice" }),
        ).toBeInTheDocument();
        expect(screen.getByText("3 votes · 75 %")).toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Voter pour Bob" }));
        expect(send).toHaveBeenCalledWith({
            type: "vote",
            payload: { roundId: "r1", targetPlayerId: "b" },
        });

        rerender(<WatchVote {...props} votedId="b" />);
        expect(screen.getByRole("button", { name: "Ton vote" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(screen.getByRole("status")).toHaveTextContent("Vote enregistré pour Bob.");
        expect(screen.getByRole("button", { name: "Voter pour Alice" })).toBeEnabled();
    });

    it("removes the vote buttons and names the winner once closed", () => {
        const closed: PhaseVote = { ...vote, status: "closed", winnerIds: ["b"] };
        render(
            <WatchVote
                round={round}
                vote={closed}
                roomState={roomState}
                votedId="b"
                send={vi.fn()}
            />,
        );
        expect(
            screen.queryByRole("button", { name: /Voter pour|Ton vote/ }),
        ).not.toBeInTheDocument();
        expect(screen.getByRole("heading")).toHaveTextContent("Bob remporte le vote du public");
    });
});
