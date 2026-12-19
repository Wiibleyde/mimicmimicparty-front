import { describe, expect, it, vi } from "vitest";
import { fakeAudioBuffer, fakeAudioContext } from "@/test/fake-round-playback";
import { playSequenceAtServerTime, replayPositionMs } from "./replay-playback";

function scheduled(timing: { startAt: number; positionMs: number }, serverNow: number) {
    const starts: [number, number][] = [];
    const stop = vi.fn();
    const audioContext = {
        ...fakeAudioContext(),
        currentTime: 5,
        createBufferSource: () =>
            ({
                connect: vi.fn(),
                start: (when: number, offset: number) => starts.push([when, offset]),
                stop,
            }) as unknown as AudioBufferSourceNode,
    };
    const buffers = [fakeAudioBuffer(4), fakeAudioBuffer(3)];
    const stopAll = playSequenceAtServerTime(audioContext, buffers, timing, serverNow);
    return { starts, stop, stopAll };
}

describe("playSequenceAtServerTime", () => {
    it("plays the take right after the original, from the shared start time", () => {
        const { starts, stop, stopAll } = scheduled({ startAt: 10_000, positionMs: 0 }, 9_000);
        expect(starts).toEqual([
            [6, 0],
            [10, 0],
        ]);
        stopAll();
        expect(stop).toHaveBeenCalledTimes(2);
    });

    it("resumes in the middle of the original", () => {
        expect(scheduled({ startAt: 10_000, positionMs: 1_500 }, 9_000).starts).toEqual([
            [6, 1.5],
            [8.5, 0],
        ]);
    });

    it("catches up with the other players when late", () => {
        expect(scheduled({ startAt: 10_000, positionMs: 0 }, 15_000).starts).toEqual([[5, 1]]);
    });

    it("plays nothing once over", () => {
        expect(scheduled({ startAt: 10_000, positionMs: 0 }, 18_000).starts).toEqual([]);
    });
});

describe("replayPositionMs", () => {
    it("waits for the start, then follows the server clock", () => {
        const state = { startAt: 10_000, positionMs: 500 };
        expect(replayPositionMs(state, 9_000)).toBe(500);
        expect(replayPositionMs(state, 12_000)).toBe(2_500);
        expect(replayPositionMs({ ...state, startAt: null }, 12_000)).toBe(500);
    });
});
