import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MicCaptureMessage } from "./mic-capture-protocol";

vi.mock("@/lib/mic-capture-processor.ts?worker&url", () => ({ default: "/processor.js" }));

const addModule = vi.fn<(url: string) => Promise<void>>();
const source = { connect: vi.fn(), disconnect: vi.fn() };
const fakeContext = {
    sampleRate: 48000,
    destination: {},
    audioWorklet: { addModule },
    createMediaStreamSource: vi.fn(() => source),
};

vi.mock("@/lib/audio-context", () => ({ sharedAudioContext: () => fakeContext }));

class FakeAudioWorkletNode {
    static last: FakeAudioWorkletNode;
    options: AudioWorkletNodeOptions | undefined;
    name: string;
    disconnect = vi.fn();
    port = {
        onmessage: null as ((event: { data: MicCaptureMessage }) => void) | null,
        postMessage: vi.fn(),
        close: vi.fn(),
    };

    constructor(_context: unknown, name: string, options?: AudioWorkletNodeOptions) {
        this.name = name;
        this.options = options;
        FakeAudioWorkletNode.last = this;
    }

    emit(message: MicCaptureMessage) {
        this.port.onmessage?.({ data: message });
    }
}

const stream = {} as MediaStream;

const loadModule = async () => {
    vi.resetModules();
    return import("./mic-capture");
};

describe("mic capture", () => {
    beforeEach(() => {
        addModule.mockReset().mockResolvedValue(undefined);
        source.connect.mockReset().mockImplementation((node) => ({
            connect: () => node,
        }));
        vi.stubGlobal("AudioWorkletNode", FakeAudioWorkletNode);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("loads the worklet module once", async () => {
        const { loadMicCaptureWorklet } = await loadModule();
        await Promise.all([loadMicCaptureWorklet(), loadMicCaptureWorklet()]);

        expect(addModule).toHaveBeenCalledTimes(1);
        expect(addModule).toHaveBeenCalledWith("/processor.js");
    });

    it("retries loading after a failure", async () => {
        addModule.mockRejectedValueOnce(new Error("network"));
        const { loadMicCaptureWorklet } = await loadModule();

        await expect(loadMicCaptureWorklet()).rejects.toThrow("network");
        await loadMicCaptureWorklet();

        expect(addModule).toHaveBeenCalledTimes(2);
    });

    it("captures mono samples until stopped", async () => {
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        const node = FakeAudioWorkletNode.last;

        expect(node.name).toBe("mic-capture");
        expect(node.options).toEqual({ channelCount: 1, channelCountMode: "explicit" });
        expect(fakeContext.createMediaStreamSource).toHaveBeenCalledWith(stream);

        node.emit({ type: "chunk", samples: Float32Array.of(1, 2) });
        const stopping = session.stop();
        expect(node.port.postMessage).toHaveBeenCalledWith({ type: "stop" });
        node.emit({ type: "chunk", samples: Float32Array.of(3) });
        node.emit({ type: "end" });

        const capture = await stopping;
        expect(Array.from(capture.samples)).toEqual([1, 2, 3]);
        expect(capture.sampleRate).toBe(48000);
        expect(source.disconnect).toHaveBeenCalled();
        expect(node.disconnect).toHaveBeenCalled();
        expect(node.port.close).toHaveBeenCalled();
        expect(session.stop()).toBe(stopping);
    });

    it("keeps the received samples when the processor never answers", async () => {
        vi.useFakeTimers();
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        FakeAudioWorkletNode.last.emit({ type: "chunk", samples: Float32Array.of(1) });

        const stopping = session.stop();
        await vi.advanceTimersByTimeAsync(200);

        expect(Array.from((await stopping).samples)).toEqual([1]);
    });
});
