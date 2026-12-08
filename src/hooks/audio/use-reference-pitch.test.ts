import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SoundLoadError, type SoundLoader } from "@/lib/audio/sound-loader";
import { errorReporter } from "@/lib/sentry";
import { extractImitationFeatures } from "@/lib/take/imitation-features";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { preloadReferencePitch, useReferencePitch } from "./use-reference-pitch";

vi.mock("@/lib/take/imitation-features", () => ({ extractImitationFeatures: vi.fn() }));
vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn(), capture: vi.fn() } }));

const extract = vi.mocked(extractImitationFeatures);
const features = (midi: number): SoundFeatures => ({
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 40,
    pitch: [midi, midi],
    onsets: [0],
});
const buffer = {
    getChannelData: () => new Float32Array(4),
    sampleRate: 48_000,
} as unknown as AudioBuffer;

describe("useReferencePitch", () => {
    let load: ReturnType<typeof vi.fn<SoundLoader["load"]>>;
    let loader: SoundLoader;

    beforeEach(() => {
        vi.clearAllMocks();
        load = vi.fn<SoundLoader["load"]>().mockResolvedValue(buffer);
        loader = { load };
    });

    it("extracts the contour of the round sound once, even when preloaded first", async () => {
        extract.mockResolvedValue(features(60));
        preloadReferencePitch("sound-a", "/sounds/a/playback.mp3", loader);
        const { result } = renderHook(() =>
            useReferencePitch("sound-a", "/sounds/a/playback.mp3", loader),
        );

        await waitFor(() => expect(result.current).toEqual(features(60)));
        expect(load).toHaveBeenCalledOnce();
        expect(extract).toHaveBeenCalledOnce();
    });

    it("does not show the previous sound's contour for a new sound", async () => {
        extract.mockResolvedValueOnce(features(60));
        let finish: (value: SoundFeatures) => void = () => {};
        extract.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
        const { result, rerender } = renderHook(
            ({ id }) => useReferencePitch(id, `/sounds/${id}/playback.mp3`, loader),
            { initialProps: { id: "sound-b" } },
        );
        await waitFor(() => expect(result.current).toEqual(features(60)));

        rerender({ id: "sound-c" });

        expect(result.current).toBeNull();
        finish(features(72));
        await waitFor(() => expect(result.current).toEqual(features(72)));
    });

    it("warns once on a failed download and retries on the next request", async () => {
        load.mockRejectedValueOnce(new SoundLoadError("Sound download failed with HTTP 503"));
        extract.mockResolvedValue(features(64));
        const { result, rerender } = renderHook(
            ({ attempt }) =>
                useReferencePitch("sound-d", `/sounds/d/playback.mp3?${attempt}`, loader),
            { initialProps: { attempt: 1 } },
        );

        await waitFor(() => expect(errorReporter.warn).toHaveBeenCalledOnce());
        expect(errorReporter.capture).not.toHaveBeenCalled();
        expect(result.current).toBeNull();

        rerender({ attempt: 2 });
        await waitFor(() => expect(result.current).toEqual(features(64)));
    });
});
