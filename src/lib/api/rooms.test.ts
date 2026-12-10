import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoom, joinRoom } from "./rooms";

const admission = {
    code: "12345",
    playerId: "p1",
    hostId: "p1",
    players: [],
    token: "t",
    sessionToken: "s",
};

describe("room admission", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        fetchMock.mockReset();
        fetchMock.mockImplementation(async () => new Response(JSON.stringify(admission)));
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => vi.unstubAllGlobals());

    it("sends the session cookie so the back recognizes a connected player", async () => {
        await createRoom("Alice", "chart-1");
        await joinRoom("12345", "Alice", "chart-1");

        expect(fetchMock.mock.calls.map(([, init]) => init?.credentials)).toEqual([
            "include",
            "include",
        ]);
    });
});
