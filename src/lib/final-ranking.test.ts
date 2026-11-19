import { describe, expect, it } from "vitest";
import type { LeaderboardEntry, RoomPlayer } from "@/lib/ws/protocol";
import { toFinalRanking } from "./final-ranking";

const player = (
    id: string,
    nickname: string,
    color: RoomPlayer["color"] = "chart-3",
): RoomPlayer => ({
    id,
    nickname,
    color,
    lobbyReady: false,
    connected: true,
});

const entry = (playerId: string, total: number, rank: number): LeaderboardEntry => ({
    playerId,
    total,
    bestRound: total,
    rank,
});

describe("toFinalRanking", () => {
    it("keeps the leaderboard order and ranks with the room nicknames", () => {
        const ranking = toFinalRanking(
            [entry("b", 300, 1), entry("a", 300, 1), entry("c", 10, 3)],
            [player("a", "Léa", "chart-1"), player("b", "Tom", "chart-2"), player("c", "Inès")],
            "a",
        );

        expect(ranking).toEqual([
            { id: "b", nickname: "Tom", color: "chart-2", total: 300, rank: 1, isSelf: false },
            { id: "a", nickname: "Léa", color: "chart-1", total: 300, rank: 1, isSelf: true },
            { id: "c", nickname: "Inès", color: "chart-3", total: 10, rank: 3, isSelf: false },
        ]);
    });

    it("skips entries of players no longer in the room", () => {
        const ranking = toFinalRanking(
            [entry("gone", 500, 1), entry("a", 100, 2)],
            [player("a", "Léa")],
            undefined,
        );

        expect(ranking.map((rankedPlayer) => rankedPlayer.id)).toEqual(["a"]);
    });
});
