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

    it("keeps nothing until the player agrees, and remembers the agreement after a reload", () => {
        const { send, result, unmount } = setup();
        expect(result.current.keepTakes).toBe(false);
        expect(send).toHaveBeenLastCalledWith({ type: "keep_takes", payload: { keep: false } });

        act(() => result.current.changeKeepTakes(true));
        expect(send).toHaveBeenLastCalledWith({ type: "keep_takes", payload: { keep: true } });
        expect(getLobbySession(ROOM)?.keepTakesConsent).toBe(true);
        unmount();

        const reloaded = setup();
        expect(reloaded.result.current.keepTakes).toBe(true);
        expect(reloaded.send).toHaveBeenLastCalledWith({
            type: "keep_takes",
            payload: { keep: true },
        });
    });

    it("ignores an old stored choice the player did not make under the opt-in", () => {
        const session = getLobbySession(ROOM);
        if (!session) throw new Error("no session");
        storeLobbySession(ROOM, { ...session, keepTakes: true } as typeof session);
        const { result, send } = setup();
        expect(result.current.keepTakes).toBe(false);
        expect(send).toHaveBeenLastCalledWith({ type: "keep_takes", payload: { keep: false } });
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
