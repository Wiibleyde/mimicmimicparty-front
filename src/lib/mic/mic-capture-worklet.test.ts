import { describe, expect, it, vi } from "vitest";
import { installMicCaptureFakes } from "@/test/fake-mic-capture";

vi.mock("./mic-capture-processor.ts?worker&url", () => ({ default: "/processor.js" }));
vi.mock("@/lib/audio/audio-context", () => ({ sharedAudioContext: () => fakes.context }));

const fakes = installMicCaptureFakes();
const stream = {} as MediaStream;

const loadModule = async () => {
    vi.resetModules();
    return import("./mic-capture");
};

describe("mic capture worklet loading", () => {
    it("loads the worklet module once", async () => {
        const { loadMicCaptureWorklet } = await loadModule();
        await Promise.all([loadMicCaptureWorklet(), loadMicCaptureWorklet()]);

        expect(fakes.addModule).toHaveBeenCalledTimes(1);
        expect(fakes.addModule).toHaveBeenCalledWith("/processor.js");
    });

    it("retries loading after a failure", async () => {
        fakes.addModule.mockRejectedValueOnce(new Error("network"));
        const { loadMicCaptureWorklet } = await loadModule();

        await expect(loadMicCaptureWorklet()).rejects.toThrow("network");
        await loadMicCaptureWorklet();

        expect(fakes.addModule).toHaveBeenCalledTimes(2);
    });

    it("rejects without throwing when AudioWorklet is missing", async () => {
        fakes.context.audioWorklet = undefined;
        const { loadMicCaptureWorklet, startMicCapture, AudioWorkletUnsupportedError } =
            await loadModule();

        const loading = loadMicCaptureWorklet();

        await expect(loading).rejects.toBeInstanceOf(AudioWorkletUnsupportedError);
        await expect(startMicCapture(stream)).rejects.toBeInstanceOf(AudioWorkletUnsupportedError);
    });

    it("rejects when AudioWorkletNode is missing", async () => {
        vi.stubGlobal("AudioWorkletNode", undefined);
        const { loadMicCaptureWorklet, AudioWorkletUnsupportedError } = await loadModule();

        await expect(loadMicCaptureWorklet()).rejects.toBeInstanceOf(AudioWorkletUnsupportedError);
        expect(fakes.addModule).not.toHaveBeenCalled();
    });
});
