import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/hooks/use-take-timer";
import type { MicCapture } from "@/lib/mic-capture";
import type { TakeAudio } from "@/lib/take-recorder";
import { useTakeCapture } from "./use-take-capture";

const {
    startMicCapture,
    loadMicCaptureWorklet,
    startTakeRecorder,
    capture,
    warn,
    UnsupportedError,
    RecorderUnsupportedError,
} = vi.hoisted(() => ({
    startMicCapture: vi.fn(),
    loadMicCaptureWorklet: vi.fn(),
    startTakeRecorder: vi.fn(),
    capture: vi.fn(),
    warn: vi.fn(),
    UnsupportedError: class extends Error {},
    RecorderUnsupportedError: class extends Error {},
}));

vi.mock("@/lib/mic-capture", () => ({
    startMicCapture,
    loadMicCaptureWorklet,
    AudioWorkletUnsupportedError: UnsupportedError,
}));
vi.mock("@/lib/take-recorder", () => ({
    startTakeRecorder,
    MediaRecorderUnsupportedError: RecorderUnsupportedError,
}));
vi.mock("@/lib/sentry", () => ({ errorReporter: { capture, warn } }));

const stream = {} as MediaStream;
const recorded: MicCapture = {
    samples: Float32Array.of(0.5),
    sampleRate: 48000,
    startTime: 1.5,
    complete: true,
};
const audio: TakeAudio = { blob: new Blob(["take"]), mimeType: "audio/webm;codecs=opus" };

const renderCapture = (status: TakeStatus, micStream: MediaStream | null = stream) =>
    renderHook(({ status, micStream }) => useTakeCapture(micStream, status), {
        initialProps: { status, micStream },
    });

describe("useTakeCapture", () => {
    let stop: ReturnType<typeof vi.fn>;
    let stopRecorder: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        stop = vi.fn().mockResolvedValue(recorded);
        stopRecorder = vi.fn().mockResolvedValue(audio);
        startMicCapture.mockReset().mockResolvedValue({ stop });
        startTakeRecorder.mockReset().mockReturnValue({ stop: stopRecorder });
        loadMicCaptureWorklet.mockReset().mockResolvedValue(undefined);
        capture.mockReset();
        warn.mockReset();
    });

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

    it("reports a capture that fails to start and keeps the audio", async () => {
        const error = new Error("worklet");
        startMicCapture.mockRejectedValue(error);
        const { result, rerender } = renderCapture("recording");
        rerender({ status: "done", micStream: stream });

        await waitFor(() => expect(result.current).toEqual({ pcm: null, audio }));
        expect(capture).toHaveBeenCalledWith(error);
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
