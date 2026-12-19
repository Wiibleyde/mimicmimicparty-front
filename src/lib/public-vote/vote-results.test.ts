import { describe, expect, it } from "vitest";
import type { PhaseChange, PhaseVote, RoomPlayer } from "@/lib/ws/protocol";
import { voteHeadline, voteRows, withVoteCounts } from "./vote-results";

const player = (id: string, nickname: string) =>
    ({ id, nickname, color: "chart-3" }) as unknown as RoomPlayer;
const roomState = { hostId: "a", players: [player("a", "Alice"), player("b", "Bob")] };
const vote = (changes: Partial<PhaseVote> = {}): PhaseVote => ({
    status: "open",
    candidates: [
        { playerId: "a", takeUrl: "/a.mp3" },
        { playerId: "b", takeUrl: null },
    ],
    counts: { a: 1, b: 2 },
    winnerIds: [],
    ...changes,
});

describe("voteRows", () => {
    it("gives the share of each candidate", () => {
        expect(voteRows(vote(), roomState)).toEqual([
            expect.objectContaining({ name: "Alice", votes: 1, percent: 33, winner: false }),
            expect.objectContaining({ name: "Bob", votes: 2, percent: 67, takeUrl: null }),
        ]);
    });

    it("shows empty bars without any vote", () => {
        const rows = voteRows(vote({ counts: { a: 0, b: 0 } }), roomState);
        expect(rows.map(({ percent }) => percent)).toEqual([0, 0]);
    });
});

describe("voteHeadline", () => {
    it("names the winner, a tie or the lack of votes once closed", () => {
        const closed = (winnerIds: string[]) =>
            voteHeadline(vote({ status: "closed", winnerIds }), roomState);
        expect(closed(["b"])).toBe("Bob remporte le vote du public");
        expect(closed(["a", "b"])).toBe("Égalité du public entre Alice et Bob");
        expect(closed([])).toMatch(/Aucun vote/);
        expect(voteHeadline(vote(), roomState)).toBe("Le public vote");
    });
});

describe("withVoteCounts", () => {
    const game = (status: PhaseVote["status"]) =>
        ({
            phase: "voting",
            deadline: null,
            round: { id: "r1", vote: vote({ status }) },
        }) as unknown as PhaseChange;
    const counts = { a: 5, b: 0 };

    it("updates the open vote of the round", () => {
        const updated = withVoteCounts(game("open"), { roundId: "r1", counts });
        expect(updated?.round?.vote?.counts).toEqual(counts);
    });

    it("ignores a late update, after the vote or for another round", () => {
        const closed = game("closed");
        const open = game("open");
        expect(withVoteCounts(closed, { roundId: "r1", counts })).toBe(closed);
        expect(withVoteCounts(open, { roundId: "r0", counts })).toBe(open);
    });
});
