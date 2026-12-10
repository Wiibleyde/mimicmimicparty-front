import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
    deferredLoader,
    fakeAudioBuffer,
    fakeAudioContext,
    round,
} from "@/test/fake-round-playback";
import { useRoundPlayback } from "./use-round-playback";
import { useSoundPreload } from "./use-sound-preload";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { warn: vi.fn(), capture: vi.fn() },
}));

describe("useRoundPlayback sabotages", () => {
    it("plays a sabotaged copy of the sound and keeps the loaded one intact", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        renderHook(() =>
            useRoundPlayback({ ...round, rule: "saturated" }, () => 9_000, {
                loader,
                audioContext,
            }),
        );
        const samples = new Float32Array([0.5, -0.25]);
        const loaded = fakeAudioBuffer(4, samples);

        await act(async () => resolve(loaded));

        expect(audioContext.createBuffer).toHaveBeenCalledWith(1, 2, 8_000);
        expect(audioContext.source.buffer).not.toBe(loaded);
        expect(audioContext.source.buffer?.getChannelData(0)[0]).toBeGreaterThan(0.5);
        expect(samples).toEqual(new Float32Array([0.5, -0.25]));
    });

    it("plays the sound as is for a score rule", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        renderHook(() =>
            useRoundPlayback({ ...round, rule: "bonus" }, () => 9_000, { loader, audioContext }),
        );
        const loaded = fakeAudioBuffer(4);

        await act(async () => resolve(loaded));

        expect(audioContext.createBuffer).not.toHaveBeenCalled();
        expect(audioContext.source.buffer).toBe(loaded);
    });

    it("plays the copy prepared while preloading during the wheel", async () => {
        const preloading = deferredLoader();
        const preloadContext = fakeAudioContext();
        const preloadAudioContext = () => preloadContext;
        const loaded = fakeAudioBuffer(4, new Float32Array([0.5, -0.25]));
        renderHook(() =>
            useSoundPreload(
                { ...round, rule: "echo" },
                { loader: preloading.loader, audioContext: preloadAudioContext },
            ),
        );
        await act(async () => preloading.resolve(loaded));
        expect(preloadContext.createBuffer).toHaveBeenCalledTimes(1);

        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        renderHook(() =>
            useRoundPlayback({ ...round, rule: "echo" }, () => 9_000, { loader, audioContext }),
        );
        await act(async () => resolve(loaded));

        expect(audioContext.createBuffer).not.toHaveBeenCalled();
        expect(audioContext.source.buffer).not.toBe(loaded);
    });
});
