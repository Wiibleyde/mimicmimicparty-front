import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl } from "@/lib/api/url";
import type { SoundLoader } from "@/lib/sound-loader";
import { type PlaybackAudioContext, useRoundPlayback } from "./use-round-playback";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { warn: vi.fn(), capture: vi.fn() },
}));

const round = {
    id: "r1",
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: 10_000,
};

function fakeAudioBuffer(duration: number, samples = new Float32Array([1, -1, 0.5, -0.5])) {
    return { duration, getChannelData: () => samples } as unknown as AudioBuffer;
}

function fakeAudioContext() {
    const source = {
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
    } as unknown as AudioBufferSourceNode;
    const audioContext: PlaybackAudioContext = {
        currentTime: 5,
        baseLatency: 0,
        outputLatency: 0,
        destination: {} as AudioDestinationNode,
        createBufferSource: vi.fn(() => source),
        resume: vi.fn(() => Promise.resolve()),
    };
    return { ...audioContext, source };
}

function deferredLoader() {
    let resolve: (buffer: AudioBuffer) => void = () => {};
    let reject: (error: Error) => void = () => {};
    const load = vi.fn(
        () =>
            new Promise<AudioBuffer>((res, rej) => {
                resolve = res;
                reject = rej;
            }),
    );
    return {
        loader: { load } satisfies SoundLoader,
        load,
        resolve: (buffer = fakeAudioBuffer(4)) => resolve(buffer),
        reject: (error = new Error("boom")) => reject(error),
    };
}

afterEach(() => {
    vi.useRealTimers();
});

describe("useRoundPlayback", () => {
    it("schedules the sound at the server start time once decoded", async () => {
        const { loader, load, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const serverNow = () => 9_000;
        const { result } = renderHook(() =>
            useRoundPlayback(round, serverNow, { loader, audioContext }),
        );

        expect(result.current).toMatchObject({ roundId: "r1", status: "pending" });
        expect(load).toHaveBeenCalledWith("s1", apiUrl("/sounds/s1/playback.mp3"));

        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.resume).toHaveBeenCalled();
        // delai = (10000 - 9000) / 1000 = 1s, ajouté à currentTime (5) => 6
        expect(audioContext.source.start).toHaveBeenCalledWith(6);
        expect(result.current).toMatchObject({
            roundId: "r1",
            status: "playing",
            duration: 4,
        });
        expect(result.current.peaks).toHaveLength(48);
    });

    it("plays the sound under StrictMode", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result } = renderHook(
            () => useRoundPlayback(round, () => 9_000, { loader, audioContext }),
            { wrapper: StrictMode },
        );

        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.source.start).toHaveBeenCalledTimes(1);
        expect(audioContext.source.start).toHaveBeenCalledWith(6);
        expect(result.current).toMatchObject({ roundId: "r1", status: "playing" });
    });

    it("reschedules when startAt changes while the sound is loading", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result, rerender } = renderHook(
            ({ startAt }) =>
                useRoundPlayback({ ...round, startAt }, () => 9_000, { loader, audioContext }),
            { initialProps: { startAt: round.startAt } },
        );

        rerender({ startAt: 12_000 });
        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.source.start).toHaveBeenCalledTimes(1);
        expect(audioContext.source.start).toHaveBeenCalledWith(8);
        expect(result.current).toMatchObject({ roundId: "r1", status: "playing" });
    });

    it("stops the playing source on unmount", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { unmount } = renderHook(() =>
            useRoundPlayback(round, () => 9_000, { loader, audioContext }),
        );

        await act(async () => resolve(fakeAudioBuffer(4)));
        expect(audioContext.source.stop).not.toHaveBeenCalled();

        unmount();

        expect(audioContext.source.stop).toHaveBeenCalledTimes(1);
    });

    it("never schedules in the past", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        // startAt déjà dépassé de 5s
        const serverNow = () => round.startAt + 5_000;
        renderHook(() => useRoundPlayback(round, serverNow, { loader, audioContext }));

        await act(async () => resolve());

        expect(audioContext.source.start).toHaveBeenCalledWith(audioContext.currentTime);
    });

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
