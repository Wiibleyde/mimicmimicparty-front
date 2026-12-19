import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/lib/take/take-status";
import {
    audio,
    loadMicCaptureWorklet,
    recorded,
    resetTakeCaptureMocks,
    startMicCapture,
    startTakeRecorder,
    stop,
    stopRecorder,
    stream,
} from "@/test/take-capture-mocks";
import { useTakeCapture } from "./use-take-capture";

vi.mock("@/lib/mic/mic-capture", async () => {
    const mocks = await import("@/test/take-capture-mocks");
    return {
        startMicCapture: mocks.startMicCapture,
        loadMicCaptureWorklet: mocks.loadMicCaptureWorklet,
        AudioWorkletUnsupportedError: mocks.UnsupportedError,
    };
});
vi.mock("@/lib/take/take-recorder", async () => {
    const mocks = await import("@/test/take-capture-mocks");
    return {
        startTakeRecorder: mocks.startTakeRecorder,
        MediaRecorderUnsupportedError: mocks.RecorderUnsupportedError,
    };
});
vi.mock("@/lib/sentry", async () => {
    const { capture, warn } = await import("@/test/take-capture-mocks");
    return { errorReporter: { capture, warn } };
});

const renderCapture = (status: TakeStatus, micStream: MediaStream | null = stream) =>
    renderHook(({ status, micStream }) => useTakeCapture(micStream, status), {
        initialProps: { status, micStream },
    });

describe("useTakeCapture", () => {
    resetTakeCaptureMocks();

    it("preloads the worklet without starting a capture", () => {
        renderCapture("idle");

        expect(loadMicCaptureWorklet).toHaveBeenCalled();
        expect(startMicCapture).not.toHaveBeenCalled();
        expect(startTakeRecorder).not.toHaveBeenCalled();
    });

    it("starts capturing and recording when the take starts", () => {
        const { rerender } = renderCapture("idle");
        rerender({ status: "recording", micStream: stream });

        expect(startMicCapture).toHaveBeenCalledWith(stream, expect.any(Function));
        expect(startTakeRecorder).toHaveBeenCalledWith(stream);
    });

    it("forwards the capture chunks to the latest listener", () => {
        const first = vi.fn();
        const latest = vi.fn();
        const { rerender } = renderHook(
            ({ onChunk }) => useTakeCapture(stream, "recording", onChunk),
            { initialProps: { onChunk: first } },
        );
        rerender({ onChunk: latest });
        const forward = startMicCapture.mock.calls[0]?.[1] as (
            samples: Float32Array,
            sampleRate: number,
        ) => void;
        const chunk = Float32Array.of(0.1, 0.2);

        forward(chunk, 48_000);

        expect(startMicCapture).toHaveBeenCalledOnce();
        expect(first).not.toHaveBeenCalled();
        expect(latest).toHaveBeenCalledWith(chunk, 48_000);
    });

    it("waits for the stream before capturing", () => {
        renderCapture("recording", null);

        expect(startMicCapture).not.toHaveBeenCalled();
        expect(startTakeRecorder).not.toHaveBeenCalled();
    });

    it("exposes the capture and the audio once the take is done", async () => {
        const { result, rerender } = renderCapture("recording");
        expect(result.current).toBeNull();

        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: recorded, audio }));
        expect(stop).toHaveBeenCalledTimes(1);
        expect(stopRecorder).toHaveBeenCalledTimes(1);
    });

    it("drops the capture of a cancelled take", async () => {
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "idle", micStream: stream });

        await waitFor(() => expect(stop).toHaveBeenCalled());
        expect(stopRecorder).toHaveBeenCalled();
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
        await waitFor(() => expect(result.current).not.toBeNull());

        rerender({ status: "idle", micStream: stream });

        expect(result.current).toBeNull();
    });

    it("stops the capture and the recorder on unmount", async () => {
        const { unmount } = renderCapture("recording");
        unmount();

        await waitFor(() => expect(stop).toHaveBeenCalled());
        expect(stopRecorder).toHaveBeenCalled();
    });
});
