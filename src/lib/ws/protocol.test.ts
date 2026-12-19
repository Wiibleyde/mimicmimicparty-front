import { describe, expect, it } from "vitest";
import {
    type AccountServerMessage,
    type LeaderboardEntry,
    type PhaseChange,
    parseAccountServerMessage,
    parseServerMessage,
    type RoundResults,
} from "./protocol";

describe("parseServerMessage", () => {
    it("parses a known server message", () => {
        const raw = JSON.stringify({ type: "pong", payload: { ts: 42, serverTs: 50 } });
        expect(parseServerMessage(raw)).toEqual({
            type: "pong",
            payload: { ts: 42, serverTs: 50 },
        });
    });

    it("parses the loading of a round", () => {
        const payload = {
            phase: "loading",
            round: {
                id: "r1",
                index: 0,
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
            },
            deadline: 1_000,
        } satisfies PhaseChange;
        expect(parseServerMessage(JSON.stringify({ type: "phase_changed", payload }))).toEqual({
            type: "phase_changed",
            payload,
        });
        expect(
            parseServerMessage(
                JSON.stringify({
                    type: "ready_progress",
                    payload: { roundId: "r1", ready: 1, total: 2 },
                }),
            ),
        ).not.toBeNull();
    });

    it("parses the reveal of a take", () => {
        const payload = {
            phase: "reveal",
            round: {
                id: "r1",
                index: 0,
                total: 3,
                rule: "echo",
                soundId: "s1",
                soundUrl: "/sounds/s1/playback.mp3",
                startAt: 2_000,
                skippedIds: [],
                revealOrder: ["p2", "p1"],
                revealedPlayerId: "p2",
                takeUrl: "/rooms/12345/rounds/r1/takes/p2.mp3",
                revealedScore: { total: 72, pitch: 80, rhythm: 53 },
                revealedTotal: 72,
                scores: { p2: 72 },
                mode: "classic",
                chain: null,
                mystery: null,
                vote: null,
            },
            deadline: 9_000,
        } satisfies PhaseChange;
        expect(parseServerMessage(JSON.stringify({ type: "phase_changed", payload }))).toEqual({
            type: "phase_changed",
            payload,
        });
    });

    it("parses round_results", () => {
        const payload = {
            roundId: "r1",
            scores: {
                p1: { total: 64, pitch: 70, rhythm: 50 },
                p2: { total: 0, pitch: null, rhythm: null },
            },
        } satisfies RoundResults;
        expect(parseServerMessage(JSON.stringify({ type: "round_results", payload }))).toEqual({
            type: "round_results",
            payload,
        });
    });

    it("parses leaderboard", () => {
        const payload = {
            entries: [
                { playerId: "p1", total: 140, bestRound: 80, rank: 1 },
                { playerId: "p2", total: 90, bestRound: 64, rank: 2 },
            ],
        } satisfies { entries: LeaderboardEntry[] };
        expect(parseServerMessage(JSON.stringify({ type: "leaderboard", payload }))).toEqual({
            type: "leaderboard",
            payload,
        });
    });

    it("accepts player_disconnected and player_reconnected", () => {
        for (const type of ["player_disconnected", "player_reconnected"]) {
            expect(
                parseServerMessage(JSON.stringify({ type, payload: { playerId: "p1" } })),
            ).toEqual({ type, payload: { playerId: "p1" } });
        }
    });

    it("rejects an unknown message type", () => {
        expect(parseServerMessage(JSON.stringify({ type: "unknown", payload: {} }))).toBeNull();
    });

    it("rejects invalid JSON", () => {
        expect(parseServerMessage("{not json")).toBeNull();
    });

    it("rejects non-string input", () => {
        expect(parseServerMessage(new ArrayBuffer(8))).toBeNull();
    });

    it("rejects JSON that is not an object", () => {
        expect(parseServerMessage("42")).toBeNull();
        expect(parseServerMessage("null")).toBeNull();
    });
});

describe("parseAccountServerMessage", () => {
    it("parses an invitation", () => {
        const message: AccountServerMessage = {
            type: "invitation_received",
            payload: {
                invitationId: "i1",
                roomCode: "12345",
                from: { userId: "u1", pseudo: "Alice", avatarUrl: null },
                expiresAt: 1_000,
            },
        };
        expect(parseAccountServerMessage(JSON.stringify(message))).toEqual(message);
    });

    it("parses a moderation notice", () => {
        const message: AccountServerMessage = {
            type: "sanction_received",
            payload: { sanctionType: "MUTE", reason: "Spam", expiresAt: 2_000 },
        };
        expect(parseAccountServerMessage(JSON.stringify(message))).toEqual(message);
    });

    it("parses a message without payload", () => {
        expect(parseAccountServerMessage('{"type":"friends_changed"}')).toEqual({
            type: "friends_changed",
        });
    });

    it("rejects a room message", () => {
        const pong = JSON.stringify({ type: "pong", payload: { ts: 1, serverTs: 2 } });
        expect(parseAccountServerMessage(pong)).toBeNull();
    });

    it("rejects invalid JSON", () => {
        expect(parseAccountServerMessage("{not json")).toBeNull();
    });
});
