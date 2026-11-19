import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SoundLoader } from "@/lib/audio/sound-loader";
import { useSoundPreload } from "./use-sound-preload";

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn(), capture: vi.fn() } }));

const round = { id: "r1", soundId: "s1", soundUrl: "/sounds/s1/playback.mp3" };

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
        resolve: (buffer = {} as AudioBuffer) => resolve(buffer),
        reject: (error = new Error("boom")) => reject(error),
    };
}

afterEach(() => {
    vi.useRealTimers();
});

describe("useSoundPreload", () => {
    it("loads the round sound from the API url", async () => {
        const { loader, load, resolve } = deferredLoader();
        const { result } = renderHook(() => useSoundPreload(round, { loader }));

        expect(result.current.status).toBe("loading");
        expect(load).toHaveBeenCalledWith("s1", "http://localhost:3000/sounds/s1/playback.mp3");

        await act(async () => resolve());
        expect(result.current).toMatchObject({ roundId: "r1", status: "loaded" });
    });

    it("is loaded right away when the round has no sound", async () => {
        const { loader, load } = deferredLoader();
        const { result } = renderHook(() =>
            useSoundPreload({ id: "r1", soundId: null, soundUrl: null }, { loader }),
        );

        await waitFor(() => expect(result.current.status).toBe("loaded"));
        expect(load).not.toHaveBeenCalled();
    });

    it("flags a slow load", async () => {
        vi.useFakeTimers();
        const { loader } = deferredLoader();
        const { result } = renderHook(() => useSoundPreload(round, { loader, slowAfterMs: 1_000 }));

        expect(result.current.slow).toBe(false);
        act(() => vi.advanceTimersByTime(1_000));
        expect(result.current.slow).toBe(true);
    });

    it("reports a failure and loads again on retry", async () => {
        const { loader, load, reject, resolve } = deferredLoader();
        const { result } = renderHook(() => useSoundPreload(round, { loader }));

        await act(async () => reject());
        expect(result.current.status).toBe("error");

        act(() => result.current.retry());
        expect(result.current.status).toBe("loading");
        expect(load).toHaveBeenCalledTimes(2);

        await act(async () => resolve());
        expect(result.current.status).toBe("loaded");
    });

    it("loads the sound of the next round", async () => {
        const { loader, load, resolve } = deferredLoader();
        const { result, rerender } = renderHook(
            ({ current }) => useSoundPreload(current, { loader }),
            {
                initialProps: { current: round },
            },
        );
        await act(async () => resolve());

        rerender({ current: { id: "r2", soundId: "s2", soundUrl: "/sounds/s2/playback.mp3" } });
        expect(result.current).toMatchObject({ roundId: "r2", status: "loading" });
        expect(load).toHaveBeenLastCalledWith("s2", "http://localhost:3000/sounds/s2/playback.mp3");
    });
});
