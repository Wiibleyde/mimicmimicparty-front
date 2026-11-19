import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { extractImitationFeatures } from "@/lib/imitation-features";
import type { MicCapture } from "@/lib/mic-capture";
import { errorReporter } from "@/lib/sentry";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { useImitationSubmission } from "./use-imitation-submission";

vi.mock("@/lib/imitation-features", () => ({ extractImitationFeatures: vi.fn() }));

const extract = vi.mocked(extractImitationFeatures);

const capture: MicCapture = {
    samples: new Float32Array(480),
    sampleRate: 48_000,
    startTime: 0,
    complete: true,
};

const features: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 10,
    pitch: [null],
    onsets: [],
};

describe("useImitationSubmission", () => {
    afterEach(() => {
        vi.clearAllMocks();
        vi.restoreAllMocks();
    });

    it("passes the features of a finished take once", async () => {
        extract.mockResolvedValue(features);
        const onFeatures = vi.fn();
        const { rerender } = renderHook(({ value }) => useImitationSubmission(value, onFeatures), {
            initialProps: { value: capture as MicCapture | null },
        });

        await waitFor(() => expect(onFeatures).toHaveBeenCalledWith(features));
        rerender({ value: capture });
        await Promise.resolve();
        expect(extract).toHaveBeenCalledOnce();
        expect(onFeatures).toHaveBeenCalledOnce();
    });

    it("does nothing while the take is not finished", () => {
        const onFeatures = vi.fn();
        renderHook(() => useImitationSubmission(null, onFeatures));

        expect(extract).not.toHaveBeenCalled();
    });

    it("sends nothing for an empty capture", async () => {
        extract.mockResolvedValue(null);
        const onFeatures = vi.fn();
        renderHook(() => useImitationSubmission(capture, onFeatures));

        await waitFor(() => expect(extract).toHaveBeenCalledOnce());
        await Promise.resolve();
        expect(onFeatures).not.toHaveBeenCalled();
    });

    it("drops the features if the screen left before the analysis ended", async () => {
        let resolve: (value: SoundFeatures) => void = () => {};
        extract.mockReturnValue(new Promise((r) => (resolve = r)));
        const onFeatures = vi.fn();
        const { unmount } = renderHook(() => useImitationSubmission(capture, onFeatures));

        unmount();
        resolve(features);
        await Promise.resolve();
        expect(onFeatures).not.toHaveBeenCalled();
    });

    it("reports an analysis failure", async () => {
        const error = new Error("boom");
        extract.mockRejectedValue(error);
        const report = vi.spyOn(errorReporter, "capture").mockImplementation(() => undefined);
        renderHook(() => useImitationSubmission(capture, vi.fn()));

        await waitFor(() => expect(report).toHaveBeenCalledWith(error));
    });
});
