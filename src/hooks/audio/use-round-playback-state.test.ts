import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    deferredLoader,
    fakeAudioBuffer,
    fakeAudioContext,
    round,
} from "@/test/fake-round-playback";
import { useRoundPlayback } from "./use-round-playback";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { warn: vi.fn(), capture: vi.fn() },
}));

afterEach(() => {
    vi.useRealTimers();
});

describe("useRoundPlayback state", () => {
    it("ticks currentTime from the server start time once playing", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        let now = 10_000;
        const { result } = renderHook(() =>
            useRoundPlayback(round, () => now, { loader, audioContext }),
        );

        await act(async () => resolve(fakeAudioBuffer(4)));
        expect(result.current.currentTime).toBe(0);

        now = 11_500;
        await act(async () => vi.advanceTimersByTime(100));
        expect(result.current.currentTime).toBeCloseTo(1.5);

        now = 20_000;
        await act(async () => vi.advanceTimersByTime(100));
        expect(result.current.currentTime).toBe(4);
    });

    it("is immediately playing when the round has no sound", () => {
        const { loader } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result } = renderHook(() =>
            useRoundPlayback(
                { id: "r1", soundId: null, soundUrl: null, startAt: 10_000 },
                () => 9_000,
                { loader, audioContext },
            ),
        );

        expect(result.current).toMatchObject({
            roundId: "r1",
            status: "playing",
            duration: 0,
        });
        expect(result.current.peaks).toEqual([]);
    });

    it("does nothing before the round has a start time", () => {
        const { loader, load } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result } = renderHook(() =>
            useRoundPlayback(
                {
                    id: "r1",
                    soundId: "s1",
                    soundUrl: "/sounds/s1/playback.mp3",
                    startAt: null,
                },
                () => 9_000,
                { loader, audioContext },
            ),
        );

        expect(result.current).toMatchObject({ roundId: null, status: "pending" });
        expect(load).not.toHaveBeenCalled();
    });

    it("flags a load error", async () => {
        const { loader, reject } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result } = renderHook(() =>
            useRoundPlayback(round, () => 9_000, { loader, audioContext }),
        );

        await act(async () => reject());

        expect(result.current).toMatchObject({ roundId: "r1", status: "error" });
    });

    it("keeps the round sound duration once the listening phase is over", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result, rerender } = renderHook(
            ({ current }: { current: typeof round | null }) =>
                useRoundPlayback(current, () => 9_000, { loader, audioContext }),
            { initialProps: { current: round as typeof round | null } },
        );
        await act(async () => resolve(fakeAudioBuffer(4)));

        rerender({ current: null });

        expect(result.current).toMatchObject({ roundId: "r1", duration: 4 });
    });
});
