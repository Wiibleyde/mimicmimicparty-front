import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/lib/take/take-status";
import {
    audio,
    capture,
    loadMicCaptureWorklet,
    RecorderUnsupportedError,
    recorded,
    resetTakeCaptureMocks,
    startMicCapture,
    startTakeRecorder,
    stopRecorder,
    stream,
    UnsupportedError,
    warn,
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

describe("useTakeCapture failures", () => {
    resetTakeCaptureMocks();

    it("reports a capture that fails to start and keeps the audio", async () => {
        const error = new Error("worklet");
        startMicCapture.mockRejectedValue(error);
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: null, audio }));
        expect(capture).toHaveBeenCalledWith(error);
    });

    // `vi.fn` intercepte les rejets de ses promesses : un rejet non géré ne se voit que sur `catch`.
    it("handles the failure as soon as the take starts", () => {
        const session = Promise.reject(new Error("worklet"));
        const onCatch = vi.spyOn(session, "catch");
        startMicCapture.mockReturnValue(session);

        renderCapture("recording");

        expect(onCatch).toHaveBeenCalled();
    });

    it("only warns when AudioWorklet is not supported", async () => {
        loadMicCaptureWorklet.mockRejectedValue(
            new UnsupportedError("AudioWorklet is not supported"),
        );
        startMicCapture.mockRejectedValue(new UnsupportedError("AudioWorklet is not supported"));
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: null, audio }));
        expect(warn).toHaveBeenCalledWith("AudioWorklet is not supported");
        expect(capture).not.toHaveBeenCalled();
    });

    it("keeps the analysis when MediaRecorder is not supported", async () => {
        startTakeRecorder.mockImplementation(() => {
            throw new RecorderUnsupportedError("MediaRecorder is not supported");
        });
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: recorded, audio: null }));
        expect(warn).toHaveBeenCalledWith("MediaRecorder is not supported");
        expect(capture).not.toHaveBeenCalled();
    });

    it("reports a recording that fails to stop", async () => {
        const error = new Error("recorder");
        stopRecorder.mockRejectedValue(error);
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: recorded, audio: null }));
        expect(capture).toHaveBeenCalledWith(error);
    });
});
