import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLobbySession, storeLobbySession } from "@/lib/lobby/session";
import { replayTake } from "@/test/fake-replay";
import { useLobbyReplay } from "./use-lobby-replay";

const ROOM = "12345";
const take = replayTake("p2");

function setup() {
    const send = vi.fn(() => true);
    const connection = { status: "open" as const, send, serverNow: () => 5_000 };
    return { send, ...renderHook(() => useLobbyReplay(ROOM, connection)) };
}

describe("useLobbyReplay", () => {
    beforeEach(() => {
        sessionStorage.clear();
        storeLobbySession(ROOM, {
            pseudo: "Alice",
            color: "chart-1",
            token: "t",
            sessionToken: "s",
            playerId: "p1",
            hostId: "p1",
        });
    });

    it("announces the choice to the server and remembers a refusal after a reload", () => {
        const { send, result, unmount } = setup();
        expect(send).toHaveBeenLastCalledWith({ type: "keep_takes", payload: { keep: true } });

        act(() => result.current.changeKeepTakes(false));
        expect(send).toHaveBeenLastCalledWith({ type: "keep_takes", payload: { keep: false } });
        expect(getLobbySession(ROOM)?.keepTakes).toBe(false);
        unmount();

        const reloaded = setup();
        expect(reloaded.result.current.keepTakes).toBe(false);
        expect(reloaded.send).toHaveBeenLastCalledWith({
            type: "keep_takes",
            payload: { keep: false },
        });
    });

    it("plays locally on the server clock without telling the room", () => {
        const { send, result } = setup();
        send.mockClear();

        act(() => result.current.control({ take, positionMs: 120.4, playing: true }, false));

        expect(send).not.toHaveBeenCalled();
        expect(result.current.state).toEqual({
            roundId: "r1",
            playerId: "p2",
            positionMs: 120,
            startAt: 5_000,
        });
    });

    it("waits for the server before playing for the whole room", () => {
        const { send, result } = setup();

        act(() => result.current.control({ take, positionMs: 0, playing: true }, true));

        expect(send).toHaveBeenLastCalledWith({
            type: "replay_control",
            payload: { roundId: "r1", playerId: "p2", positionMs: 0, playing: true },
        });
        expect(result.current.state).toBeNull();
    });
});
