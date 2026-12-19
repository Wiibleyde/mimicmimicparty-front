import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyActions } from "./use-lobby-actions";

vi.mock("@/lib/audio/unlock-audio", () => ({ unlockAudio: vi.fn() }));

describe("useLobbyActions", () => {
    it("envoie l'enchaînement choisi avec start_game, auto par défaut", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() => useLobbyActions({ status: "open", send }));

        act(() => result.current.startGame());
        expect(send).toHaveBeenLastCalledWith({
            type: "start_game",
            payload: { rounds: result.current.rounds, advance: "auto" },
        });

        act(() => result.current.setAdvance("manual"));
        act(() => result.current.startGame());
        expect(send).toHaveBeenLastCalledWith({
            type: "start_game",
            payload: { rounds: result.current.rounds, advance: "manual" },
        });
    });
});
