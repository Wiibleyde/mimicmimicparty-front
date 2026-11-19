import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MicCapture } from "@/lib/mic/mic-capture";
import { extractImitationFeatures } from "@/lib/take/imitation-features";
import type { SoundFeatures } from "@/lib/ws/protocol";
import { useImitationAnalysis } from "./use-imitation-analysis";

vi.mock("@/lib/take/imitation-features", () => ({ extractImitationFeatures: vi.fn() }));
vi.mock("@/lib/sentry", () => ({ errorReporter: { capture: vi.fn() } }));

const extract = vi.mocked(extractImitationFeatures);
const capture: MicCapture = {
    samples: new Float32Array(4),
    sampleRate: 16_000,
    startTime: 0,
    complete: true,
};
const features: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    hopMs: 20,
    durationMs: 40,
    pitch: [60, 62],
    onsets: [0],
};

describe("useImitationAnalysis", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        extract.mockReset();
    });
    afterEach(() => vi.useRealTimers());

    it("analyses the capture once the threshold has settled", async () => {
        extract.mockResolvedValue(features);
        const { result, rerender } = renderHook(
            ({ threshold }) => useImitationAnalysis(threshold),
            { initialProps: { threshold: 0.1 } },
        );
        act(() => result.current.setCapture(capture));
        rerender({ threshold: 0.2 });
        rerender({ threshold: 0.3 });

        await act(() => vi.advanceTimersByTimeAsync(150));

        expect(extract).toHaveBeenCalledTimes(1);
        expect(extract).toHaveBeenCalledWith(capture, { yinThreshold: 0.3 });
        expect(result.current.imitation).toEqual({ features, yinThreshold: 0.3 });
    });

    it("does nothing without capture", async () => {
        renderHook(() => useImitationAnalysis(0.1));

        await act(() => vi.advanceTimersByTimeAsync(500));

        expect(extract).not.toHaveBeenCalled();
    });

    it("reports a capture without any sound", async () => {
        extract.mockResolvedValue(null);
        const { result } = renderHook(() => useImitationAnalysis(0.1));
        act(() => result.current.setCapture(capture));

        await act(() => vi.advanceTimersByTimeAsync(150));

        expect(result.current.imitation).toBeNull();
        expect(result.current.analysisError).toBe("Aucun son capté pendant la prise.");
    });

    it("reports a failed analysis", async () => {
        extract.mockRejectedValue(new Error("boom"));
        const { result } = renderHook(() => useImitationAnalysis(0.1));
        act(() => result.current.setCapture(capture));

        await act(() => vi.advanceTimersByTimeAsync(150));

        expect(result.current.analysisError).toBe("L'analyse de la prise a échoué.");
    });

    it("clears the take and its analysis on reset", async () => {
        extract.mockResolvedValue(features);
        const { result } = renderHook(() => useImitationAnalysis(0.1));
        act(() => result.current.setCapture(capture));
        await act(() => vi.advanceTimersByTimeAsync(150));
        expect(result.current.imitation).not.toBeNull();

        act(() => result.current.reset());
        await act(() => vi.advanceTimersByTimeAsync(500));

        expect(result.current.imitation).toBeNull();
        expect(result.current.analysisError).toBeNull();
        expect(extract).toHaveBeenCalledTimes(1);
    });
});
