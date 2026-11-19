import { beforeEach, vi } from "vitest";
import type { MicCapture } from "@/lib/mic/mic-capture";
import type { TakeAudio } from "@/lib/take/take-recorder";

export const startMicCapture = vi.fn();
export const loadMicCaptureWorklet = vi.fn();
export const startTakeRecorder = vi.fn();
export const capture = vi.fn();
export const warn = vi.fn();
export const stop = vi.fn();
export const stopRecorder = vi.fn();
export class UnsupportedError extends Error {}
export class RecorderUnsupportedError extends Error {}

export const stream = {} as MediaStream;
export const recorded: MicCapture = {
    samples: Float32Array.of(0.5),
    sampleRate: 48000,
    startTime: 1.5,
    complete: true,
};
export const audio: TakeAudio = { blob: new Blob(["take"]), mimeType: "audio/webm;codecs=opus" };

/**
 * Doublures de `mic-capture`, `take-recorder` et `sentry` pour `useTakeCapture`. Les fichiers de
 * test les branchent avec `vi.mock(chemin, async () => ...)` (import différé : ce module ne doit
 * pas être évalué avant que le hook soit importé) puis appellent `resetTakeCaptureMocks()`.
 */
export function resetTakeCaptureMocks() {
    beforeEach(() => {
        stop.mockReset().mockResolvedValue(recorded);
        stopRecorder.mockReset().mockResolvedValue(audio);
        startMicCapture.mockReset().mockResolvedValue({ stop });
        startTakeRecorder.mockReset().mockReturnValue({ stop: stopRecorder });
        loadMicCaptureWorklet.mockReset().mockResolvedValue(undefined);
        capture.mockReset();
        warn.mockReset();
    });
}
