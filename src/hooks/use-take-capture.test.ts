import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/hooks/use-take-timer";
import type { MicCapture } from "@/lib/mic-capture";
import { useTakeCapture } from "./use-take-capture";

const { startMicCapture, loadMicCaptureWorklet, capture } = vi.hoisted(() => ({
    startMicCapture: vi.fn(),
    loadMicCaptureWorklet: vi.fn(),
    capture: vi.fn(),
}));

vi.mock("@/lib/mic-capture", () => ({ startMicCapture, loadMicCaptureWorklet }));
vi.mock("@/lib/sentry", () => ({ errorReporter: { capture } }));

const stream = {} as MediaStream;
const recorded: MicCapture = { samples: Float32Array.of(0.5), sampleRate: 48000 };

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
});
