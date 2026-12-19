// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { getStoredReady, setStoredReady } from "./ready-storage";
import {
    clearLobbySession,
    getLobbySession,
    markTokenConsumed,
    storeLobbySession,
} from "./session";

const session = {
    pseudo: "Alice",
    color: "chart-1",
    token: "t",
    sessionToken: "s",
    playerId: "p1",
    hostId: "p1",
} as const;

describe("lobby session", () => {
    beforeEach(() => sessionStorage.clear());

    it("returns the stored session", () => {
        storeLobbySession("12345", session);
        expect(getLobbySession("12345")).toEqual(session);
    });

    it("ignores a session stored without a sessionToken", () => {
        const { sessionToken: _, ...legacy } = session;
        sessionStorage.setItem("lobby-session:12345", JSON.stringify(legacy));
        expect(getLobbySession("12345")).toBeNull();
    });

    it("ignores malformed storage", () => {
        sessionStorage.setItem("lobby-session:12345", "{nope");
        expect(getLobbySession("12345")).toBeNull();
        sessionStorage.setItem("lobby-session:12345", "null");
        expect(getLobbySession("12345")).toBeNull();
    });

    it("marks the connection token as consumed", () => {
        storeLobbySession("12345", session);
        markTokenConsumed("12345");
        expect(getLobbySession("12345")?.tokenConsumed).toBe(true);
    });

    it("clears the session and the ready state of the room", () => {
        storeLobbySession("12345", session);
        setStoredReady("12345", "p1", true);
        clearLobbySession("12345");
        expect(getLobbySession("12345")).toBeNull();
        expect(getStoredReady("12345", "p1")).toBe(false);
    });
});
