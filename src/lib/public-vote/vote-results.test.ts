import { describe, expect, it } from "vitest";
import type { PhaseVote, RoomPlayer } from "@/lib/ws/protocol";
import { voteHeadline, voteRows } from "./vote-results";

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
