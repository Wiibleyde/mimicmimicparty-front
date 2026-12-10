import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyFavorite } from "./use-lobby-favorite";

describe("useLobbyFavorite", () => {
    it("sends the vote and remembers it", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() => useLobbyFavorite(send));

        act(() => result.current.pick("r1", "p2"));

        expect(send).toHaveBeenCalledWith({
            type: "favorite",
            payload: { roundId: "r1", playerId: "p2" },
        });
        expect(result.current.choice).toEqual({ roundId: "r1", playerId: "p2" });
    });

    it("does not resend the same vote", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() => useLobbyFavorite(send));

        act(() => result.current.pick("r1", "p2"));
        act(() => result.current.pick("r1", "p2"));

        expect(send).toHaveBeenCalledTimes(1);
    });

    it("keeps the previous vote when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyFavorite(() => false));

        act(() => result.current.pick("r1", "p2"));

        expect(result.current.choice).toBeNull();
    });

    it("goes back to the previous vote when the server refuses the new one", () => {
        const { result } = renderHook(() => useLobbyFavorite(() => true));
        act(() => result.current.pick("r1", "p2"));
        act(() => result.current.onPhaseChanged());
        act(() => result.current.pick("r1", "p3"));

        let handled = false;
        act(() => {
            handled = result.current.handleRefusal("INVALID_FAVORITE");
        });

        expect(handled).toBe(true);
        expect(result.current.choice).toEqual({ roundId: "r1", playerId: "p2" });
    });

    it("leaves other refusals to the rest of the lobby", () => {
        const { result } = renderHook(() => useLobbyFavorite(() => true));

        expect(result.current.handleRefusal("INVALID_FAVORITE")).toBe(false);
        act(() => result.current.pick("r1", "p2"));
        expect(result.current.handleRefusal("NOT_HOST")).toBe(false);
        act(() => result.current.onPhaseChanged());
        expect(result.current.handleRefusal("INVALID_PHASE")).toBe(false);
    });

    it("forgets the vote and the results for the next game", () => {
        const { result } = renderHook(() => useLobbyFavorite(() => true));
        act(() => {
            result.current.pick("r1", "p2");
            result.current.applyResults({ roundId: "r1", votes: { p2: 1 }, totals: { p2: 1 } });
        });

        act(() => result.current.reset());

        expect(result.current.choice).toBeNull();
        expect(result.current.results).toBeNull();
    });
});
