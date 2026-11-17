import { describe, expect, it } from "vitest";
import { parseServerMessage } from "./protocol";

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
                soundId: "s1",
                soundUrl: "/sounds/s1/playback.mp3",
                startAt: null,
                skippedIds: [],
                scores: {},
            },
            deadline: 1_000,
        };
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
