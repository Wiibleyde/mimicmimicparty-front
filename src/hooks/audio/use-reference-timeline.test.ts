import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SoundLoader } from "@/lib/audio/sound-loader";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { useReferenceTimeline } from "./use-reference-timeline";

const features: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 2000,
    pitch: [],
    onsets: [0, 1000],
};
const buffer = {
    duration: 2,
    getChannelData: () => new Float32Array(200).fill(0.5),
} as unknown as AudioBuffer;
const SOUND_URL = "/sounds/a/playback.mp3";

describe("useReferenceTimeline", () => {
    let load: ReturnType<typeof vi.fn<SoundLoader["load"]>>;
    let loader: SoundLoader;

    beforeEach(() => {
        load = vi.fn<SoundLoader["load"]>().mockResolvedValue(buffer);
        loader = { load };
    });

    it("places the sound and its attacks on the take axis", async () => {
        const { result } = renderHook(() =>
            useReferenceTimeline("sound-a", SOUND_URL, features, 4, 40, loader),
        );

        await waitFor(() => expect(result.current).not.toBeNull());
        expect(result.current?.peaks).toHaveLength(20);
        expect(result.current?.slotCount).toBe(40);
        expect(result.current?.onsets).toEqual([0, 0.25]);
    });

    it("has no timeline while the contour is missing", () => {
        const { result } = renderHook(() =>
            useReferenceTimeline("sound-a", SOUND_URL, null, 4, 40, loader),
        );

        expect(result.current).toBeNull();
        expect(load).not.toHaveBeenCalled();
    });

    it("has no timeline when the sound fails to load", async () => {
        load.mockRejectedValue(new Error("network"));
        const { result } = renderHook(() =>
            useReferenceTimeline("sound-a", SOUND_URL, features, 4, 40, loader),
        );

        await waitFor(() => expect(load).toHaveBeenCalled());
        await act(() => Promise.resolve());
        expect(result.current).toBeNull();
    });

    it("does not show the previous sound for a new one", async () => {
        const { result, rerender } = renderHook(
            ({ id }) => useReferenceTimeline(id, SOUND_URL, features, 4, 40, loader),
            { initialProps: { id: "sound-a" } },
        );
        await waitFor(() => expect(result.current).not.toBeNull());
        load.mockReturnValue(new Promise(() => undefined));

        rerender({ id: "sound-b" });

        expect(result.current).toBeNull();
    });
});
