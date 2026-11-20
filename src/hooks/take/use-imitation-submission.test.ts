import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MicCapture } from "@/lib/mic/mic-capture";
import { errorReporter } from "@/lib/sentry";
import { extractImitationFeatures } from "@/lib/take/imitation-features";
import type { TakeAudio } from "@/lib/take/take-recorder";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { useImitationSubmission } from "./use-imitation-submission";
import type { TakeCapture } from "./use-take-capture";

vi.mock("@/lib/take/imitation-features", () => ({ extractImitationFeatures: vi.fn() }));

const extract = vi.mocked(extractImitationFeatures);

const pcm: MicCapture = {
    samples: new Float32Array(480),
    sampleRate: 48_000,
    startTime: 0,
    complete: true,
};
const audio: TakeAudio = { blob: new Blob(["take"]), mimeType: "audio/webm;codecs=opus" };
const capture: TakeCapture = { pcm, audio };

const features: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 10,
    pitch: [null],
    onsets: [],
};

const handlers = () => ({ onAudio: vi.fn(), onFeatures: vi.fn() });

describe("useImitationSubmission", () => {
    afterEach(() => {
        vi.clearAllMocks();
        vi.restoreAllMocks();
    });

    it("passes the audio then the features of a finished take once", async () => {
        extract.mockResolvedValue(features);
        const { onAudio, onFeatures } = handlers();
        const { rerender } = renderHook(
            ({ value }) => useImitationSubmission(value, { onAudio, onFeatures }),
            { initialProps: { value: capture as TakeCapture | null } },
        );

        await waitFor(() => expect(onFeatures).toHaveBeenCalledWith(features));
        expect(onAudio).toHaveBeenCalledWith(audio);
        expect(onAudio.mock.invocationCallOrder[0]).toBeLessThan(
            onFeatures.mock.invocationCallOrder[0],
        );
        rerender({ value: capture });
        await Promise.resolve();
        expect(extract).toHaveBeenCalledOnce();
        expect(onAudio).toHaveBeenCalledOnce();
        expect(onFeatures).toHaveBeenCalledOnce();
    });

    it("does nothing while the take is not finished", () => {
        const { onAudio, onFeatures } = handlers();
        renderHook(() => useImitationSubmission(null, { onAudio, onFeatures }));

        expect(extract).not.toHaveBeenCalled();
        expect(onAudio).not.toHaveBeenCalled();
    });

    it("sends the features without audio when the recording failed", async () => {
        extract.mockResolvedValue(features);
        const { onAudio, onFeatures } = handlers();
        renderHook(() => useImitationSubmission({ pcm, audio: null }, { onAudio, onFeatures }));

        await waitFor(() => expect(onFeatures).toHaveBeenCalledWith(features));
        expect(onAudio).not.toHaveBeenCalled();
    });

    it("sends nothing for an empty capture", async () => {
        extract.mockResolvedValue(null);
        const { onAudio, onFeatures } = handlers();
        renderHook(() => useImitationSubmission(capture, { onAudio, onFeatures }));

        await waitFor(() => expect(extract).toHaveBeenCalledOnce());
        await Promise.resolve();
        expect(onFeatures).not.toHaveBeenCalled();
    });

    it("drops the features if the screen left before the analysis ended", async () => {
        let resolve: (value: SoundFeatures) => void = () => {};
        extract.mockReturnValue(new Promise((r) => (resolve = r)));
        const { onAudio, onFeatures } = handlers();
        const { unmount } = renderHook(() =>
            useImitationSubmission(capture, { onAudio, onFeatures }),
        );

        unmount();
        resolve(features);
        await Promise.resolve();
        expect(onFeatures).not.toHaveBeenCalled();
    });

    it("reports an analysis failure", async () => {
        const error = new Error("boom");
        extract.mockRejectedValue(error);
        const report = vi.spyOn(errorReporter, "capture").mockImplementation(() => undefined);
        renderHook(() => useImitationSubmission(capture, handlers()));

        await waitFor(() => expect(report).toHaveBeenCalledWith(error));
    });
});
