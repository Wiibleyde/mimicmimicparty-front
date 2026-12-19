import { describe, expect, it } from "vitest";
import type { PhaseRound, RoomPlayer } from "@/lib/ws/protocol";
import { EMPTY_STANDINGS, scoreBoard } from "./score-board";

const players: RoomPlayer[] = [
    {
        id: "a",
        nickname: "Léa",
        color: "chart-1",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
    {
        id: "b",
        nickname: "Tom",
        color: "chart-3",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
    {
        id: "c",
        nickname: "Inès",
        color: "chart-2",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
];

const round = (id: string, overrides: Partial<PhaseRound> = {}): PhaseRound => ({
    id,
    index: 1,
    total: 3,
    rule: "echo",
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: null,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    revealedTotal: null,
    scores: {},
    mode: "classic",
    chain: null,
    mystery: null,
    vote: null,
    ...overrides,
});

const previousRound = {
    roundId: "r1",
    entries: [
        { playerId: "a", total: 100, bestRound: 100, rank: 1 },
        { playerId: "b", total: 50, bestRound: 50, rank: 2 },
        { playerId: "c", total: 0, bestRound: 0, rank: 3 },
    ],
};

describe("scoreBoard", () => {
    it("adds the revealed scores of the round to the previous totals", () => {
        const rows = scoreBoard(
            players,
            previousRound,
            round("r2", { revealOrder: ["b", "a"], revealedPlayerId: "b", scores: { b: 80 } }),
            "a",
        );

        expect(
            rows.map(({ id, total, roundScore, awaitingReveal }) => ({
                id,
                total,
                roundScore,
                awaitingReveal,
            })),
        ).toEqual([
            { id: "a", total: 100, roundScore: null, awaitingReveal: true },
            { id: "b", total: 130, roundScore: 80, awaitingReveal: false },
            { id: "c", total: 0, roundScore: null, awaitingReveal: false },
        ]);
        expect(rows[0].isSelf).toBe(true);
    });

    it("does not count the round twice and keeps players without a take apart in results", () => {
        const rows = scoreBoard(
            players,
            {
                roundId: "r2",
                entries: [
                    { playerId: "a", total: 160, bestRound: 100, rank: 1 },
                    { playerId: "b", total: 130, bestRound: 80, rank: 2 },
                    { playerId: "c", total: 0, bestRound: 0, rank: 3 },
                ],
            },
            round("r2", { revealOrder: ["b", "a"], scores: { a: 60, b: 80, c: 0 } }),
            undefined,
        );

        expect(
            rows.map(({ total, roundScore, awaitingReveal }) => [
                total,
                roundScore,
                awaitingReveal,
            ]),
        ).toEqual([
            [160, 60, false],
            [130, 80, false],
            [0, null, false],
        ]);
    });

    it("starts every player at zero before any leaderboard", () => {
        const rows = scoreBoard(players, EMPTY_STANDINGS, null, undefined);

        expect(rows.map((row) => row.total)).toEqual([0, 0, 0]);
    });
});
