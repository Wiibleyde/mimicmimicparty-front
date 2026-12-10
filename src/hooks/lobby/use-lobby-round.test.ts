import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { fakeAudioContext } from "@/test/fake-round-playback";
import { useLobbyRound } from "./use-lobby-round";

vi.mock("@/lib/audio/audio-context", () => ({
    sharedAudioContext: () => fakeAudioContext(),
}));

const baseConnection = { status: "open" as const, serverNow: () => Date.now() };

describe("useLobbyRound controls", () => {
    it("onNext envoie next", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() =>
            useLobbyRound({
                game: null,
                readyProgress: null,
                selfId: "a",
                connection: { ...baseConnection, send },
            }),
        );
        act(() => result.current.onNext());
        expect(send).toHaveBeenCalledWith({ type: "next" });
    });

    it("onRevealPlayer envoie reveal_player avec le bon joueur", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() =>
            useLobbyRound({
                game: null,
                readyProgress: null,
                selfId: "a",
                connection: { ...baseConnection, send },
            }),
        );
        act(() => result.current.onRevealPlayer("bob"));
        expect(send).toHaveBeenCalledWith({
            type: "reveal_player",
            payload: { playerId: "bob" },
        });
    });
});
