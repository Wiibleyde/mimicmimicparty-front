import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/hooks/use-take-timer";
import type { MicCapture } from "@/lib/mic-capture";
import { useTakeCapture } from "./use-take-capture";

const { startMicCapture, loadMicCaptureWorklet, capture, warn, UnsupportedError } = vi.hoisted(
    () => ({
        startMicCapture: vi.fn(),
        loadMicCaptureWorklet: vi.fn(),
        capture: vi.fn(),
        warn: vi.fn(),
        UnsupportedError: class extends Error {},
    }),
);

vi.mock("@/lib/mic-capture", () => ({
    startMicCapture,
    loadMicCaptureWorklet,
    AudioWorkletUnsupportedError: UnsupportedError,
}));
vi.mock("@/lib/sentry", () => ({ errorReporter: { capture, warn } }));

const stream = {} as MediaStream;
const recorded: MicCapture = {
    samples: Float32Array.of(0.5),
    sampleRate: 48000,
    startTime: 1.5,
    complete: true,
};

const renderCapture = (status: TakeStatus, micStream: MediaStream | null = stream) =>
    renderHook(({ status, micStream }) => useTakeCapture(micStream, status), {
        initialProps: { status, micStream },
    });

describe("useTakeCapture", () => {
    let stop: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        stop = vi.fn().mockResolvedValue(recorded);
        startMicCapture.mockReset().mockResolvedValue({ stop });
        loadMicCaptureWorklet.mockReset().mockResolvedValue(undefined);
        capture.mockReset();
        warn.mockReset();
    });

    it("preloads the worklet without starting a capture", () => {
        renderCapture("idle");

        expect(loadMicCaptureWorklet).toHaveBeenCalled();
        expect(startMicCapture).not.toHaveBeenCalled();
    });

    it("starts capturing when the take starts", () => {
        const { rerender } = renderCapture("idle");
        rerender({ status: "recording", micStream: stream });

        expect(startMicCapture).toHaveBeenCalledWith(stream);
    });

    it("waits for the stream before capturing", () => {
        renderCapture("recording", null);

        expect(startMicCapture).not.toHaveBeenCalled();
    });

    it("exposes the capture once the take is done", async () => {
        const { result, rerender } = renderCapture("recording");
        expect(result.current).toBeNull();

        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toBe(recorded));
        expect(stop).toHaveBeenCalledTimes(1);
    });

    it("drops the capture of a cancelled take", async () => {
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "idle", micStream: stream });

        await waitFor(() => expect(stop).toHaveBeenCalled());
        expect(result.current).toBeNull();
    });

    it("stops and drops the capture when the microphone is lost during the take", async () => {
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "recording", micStream: null });

        await waitFor(() => expect(stop).toHaveBeenCalled());
        rerender({ status: "idle", micStream: null });
        expect(result.current).toBeNull();
    });

    it("clears the previous capture when a new take starts", async () => {
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });
        await waitFor(() => expect(result.current).toBe(recorded));

        rerender({ status: "idle", micStream: stream });

        expect(result.current).toBeNull();
    });

    it("stops the capture on unmount", async () => {
        const { unmount } = renderCapture("recording");
        unmount();

        await waitFor(() => expect(stop).toHaveBeenCalled());
    });

    it("reports a capture that fails to start", async () => {
        const error = new Error("worklet");
        startMicCapture.mockRejectedValue(error);
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(capture).toHaveBeenCalledWith(error));
        expect(result.current).toBeNull();
    });

    it("only warns when AudioWorklet is not supported", async () => {
        loadMicCaptureWorklet.mockRejectedValue(
            new UnsupportedError("AudioWorklet is not supported"),
        );
        startMicCapture.mockRejectedValue(new UnsupportedError("AudioWorklet is not supported"));
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(warn).toHaveBeenCalledWith("AudioWorklet is not supported"));
        expect(capture).not.toHaveBeenCalled();
        expect(result.current).toBeNull();
    });
});
