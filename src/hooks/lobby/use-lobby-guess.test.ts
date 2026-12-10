import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyGuess } from "./use-lobby-guess";

describe("useLobbyGuess", () => {
    it("sends the answer and remembers it for its round only", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyGuess(send));

        act(() => result.current.guess("r1", 2));

        expect(send).toHaveBeenCalledWith({ type: "guess", payload: { roundId: "r1", choice: 2 } });
        expect(result.current.pendingChoice("r1")).toBe(2);
        expect(result.current.pendingChoice("r2")).toBeNull();
    });

    it("forgets nothing when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyGuess(() => false));

        act(() => result.current.guess("r1", 0));

        expect(result.current.pendingChoice("r1")).toBeNull();
    });

    it("lets the player answer again after a refused answer", () => {
        const { result } = renderHook(() => useLobbyGuess(() => true));
        act(() => result.current.guess("r1", 1));

        let handled = false;
        act(() => {
            handled = result.current.handleRefusal("INVALID_GUESS");
        });

        expect(handled).toBe(true);
        expect(result.current.pendingChoice("r1")).toBeNull();
        expect(result.current.handleRefusal("INVALID_PHASE")).toBe(false);
    });
});
