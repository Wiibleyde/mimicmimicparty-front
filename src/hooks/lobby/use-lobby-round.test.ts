import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PhaseChange } from "@/lib/ws/protocol";
import { useLobbyRound } from "./use-lobby-round";

vi.mock("@/hooks/audio/use-round-playback", () => ({
    useRoundPlayback: () => ({ roundId: null, status: "pending", duration: 0 }),
}));
vi.mock("@/hooks/audio/use-sound-preload", () => ({
    useSoundPreload: () => ({ roundId: null, status: "loading", slow: false }),
}));

const imitating = (deadline: number) =>
    ({ phase: "imitating", round: null, deadline }) satisfies PhaseChange;

describe("useLobbyRound", () => {
    it("takes the countdown out of the time left to record", () => {
        const connection = { status: "open" as const, send: vi.fn(), serverNow: () => 1000 };
        const { result } = renderHook(() =>
            useLobbyRound({
                game: imitating(16_000),
                readyProgress: null,
                selfId: "me",
                connection,
            }),
        );

        expect(result.current.imitatingMaxSeconds).toBe(12);
    });
});
