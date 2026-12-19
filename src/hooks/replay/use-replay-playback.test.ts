import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReplayState } from "@/lib/ws/protocol";
import { replayTake } from "@/test/fake-replay";
import { deferredLoader, fakeAudioBuffer, fakeAudioContext } from "@/test/fake-round-playback";
import { useReplayPlayback } from "./use-replay-playback";

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn(), capture: vi.fn() } }));

const take = replayTake("p2");
const playingState: ReplayState = { roundId: "r1", playerId: "p2", positionMs: 0, startAt: 10_000 };

describe("useReplayPlayback", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    function setup(initialState: ReplayState | null) {
        let now = 10_000;
        const original = deferredLoader();
        const imitation = deferredLoader();
        const audioContext = fakeAudioContext();
        const hook = renderHook(
            ({ state }) =>
                useReplayPlayback({
                    take,
                    state,
                    serverNow: () => now,
                    takeLoader: imitation.loader,
                    originalLoader: original.loader,
                    audioContext,
                }),
            { initialProps: { state: initialState } },
        );
        const advance = (ms: number) =>
            act(() => {
                now += ms;
                vi.advanceTimersByTime(ms);
            });
        return { ...hook, original, imitation, audioContext, advance };
    }

    it("chains the original and the take, then ends", async () => {
        const { result, original, imitation, audioContext, advance } = setup(playingState);
        expect(result.current.status).toBe("loading");

        await act(async () => {
            original.resolve(fakeAudioBuffer(2));
            imitation.resolve(fakeAudioBuffer(3));
        });

        expect(audioContext.source.start).toHaveBeenCalledTimes(2);
        expect(result.current).toMatchObject({
            status: "loaded",
            playing: true,
            originalMs: 2_000,
        });
        advance(2_500);
        expect(result.current.positionMs).toBe(2_500);
        advance(3_000);
        expect(result.current).toMatchObject({ playing: false, positionMs: 5_000 });
    });

    it("stops the sources on pause", async () => {
        const { result, rerender, original, imitation, audioContext } = setup(playingState);
        await act(async () => {
            original.resolve(fakeAudioBuffer(2));
            imitation.resolve(fakeAudioBuffer(3));
        });

        rerender({ state: { ...playingState, positionMs: 700, startAt: null } });

        expect(audioContext.source.stop).toHaveBeenCalledTimes(2);
        expect(result.current).toMatchObject({ playing: false, positionMs: 700 });
    });

    it("reports a take that does not load", async () => {
        const { result, original, imitation } = setup(null);
        await act(async () => {
            original.resolve(fakeAudioBuffer(2));
            imitation.reject();
        });
        expect(result.current.status).toBe("error");
    });
});
