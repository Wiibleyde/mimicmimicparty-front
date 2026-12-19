import { describe, expect, it } from "vitest";
import type { LeaderboardEntry, RoomPlayer } from "@/lib/ws/protocol";
import {
    displayName,
    type FinalRankingPlayer,
    recapText,
    titleRevealOrder,
    toFinalRanking,
    winnerTitle,
} from "./final-ranking";

const player = (
    id: string,
    nickname: string,
    color: RoomPlayer["color"] = "chart-3",
): RoomPlayer => ({
    id,
    nickname,
    color,
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected: true,
    voiceMuted: false,
    cameraOn: false,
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
            {
                id: "b",
                nickname: "Tom",
                color: "chart-2",
                avatarUrl: null,
                total: 300,
                rank: 1,
                isSelf: false,
            },
            {
                id: "a",
                nickname: "Léa",
                color: "chart-1",
                avatarUrl: null,
                total: 300,
                rank: 1,
                isSelf: true,
            },
            {
                id: "c",
                nickname: "Inès",
                color: "chart-3",
                avatarUrl: null,
                total: 10,
                rank: 3,
                isSelf: false,
            },
        ]);
    });

    it("gives each player their title and ignores the unknown ones", () => {
        const ranking = toFinalRanking(
            [entry("a", 300, 1), entry("b", 200, 2), entry("c", 10, 3)],
            [player("a", "Léa"), player("b", "Tom"), player("c", "Inès")],
            undefined,
            [
                { id: "future" as "funniest", playerIds: ["c"] },
                { id: "funniest", playerIds: ["a", "c"] },
                { id: "latest", playerIds: ["b"] },
            ],
        );

        expect(ranking.map(({ title }) => title)).toEqual(["funniest", "latest", "funniest"]);
        expect(titleRevealOrder(ranking)).toEqual(["c", "b", "a"]);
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

const ranked = (
    nickname: string,
    rank: number,
    overrides: Partial<FinalRankingPlayer> = {},
): FinalRankingPlayer => ({
    id: nickname,
    nickname,
    color: "chart-1",
    total: 100,
    rank,
    isSelf: false,
    ...overrides,
});

describe("winnerTitle", () => {
    it("announces the end of the game when nobody is ranked", () => {
        expect(winnerTitle([])).toBe("Partie terminée !");
    });

    it("names a single winner", () => {
        expect(winnerTitle([ranked("Tom", 1), ranked("Léa", 2)])).toBe("Tom gagne la partie !");
    });

    it("speaks to the winner when it is the local player", () => {
        expect(winnerTitle([ranked("Tom", 1, { isSelf: true })])).toBe("Tu gagnes la partie !");
    });

    it("lists every winner on a tie", () => {
        expect(winnerTitle([ranked("Tom", 1), ranked("Léa", 1)])).toBe(
            "Égalité ! Tom et Léa gagnent la partie !",
        );
    });
});

describe("displayName", () => {
    it("flags the local player", () => {
        expect(displayName(ranked("Tom", 1, { isSelf: true }))).toBe("Tom (toi)");
        expect(displayName(ranked("Tom", 1))).toBe("Tom");
    });
});

describe("recapText", () => {
    it("lists the ranking with the titles", () => {
        expect(recapText([ranked("Tom", 1, { title: "latest" }), ranked("Léa", 2)])).toBe(
            "MimicMimicParty\n1. Tom - 100 pts - Le plus en retard\n2. Léa - 100 pts",
        );
    });
});
