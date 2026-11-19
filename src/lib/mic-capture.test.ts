import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MicCaptureMessage } from "./mic-capture-protocol";

vi.mock("@/lib/mic-capture-processor.ts?worker&url", () => ({ default: "/processor.js" }));

const addModule = vi.fn<(url: string) => Promise<void>>();
const source = { connect: vi.fn(), disconnect: vi.fn() };
const fakeContext: {
    sampleRate: number;
    destination: object;
    audioWorklet?: { addModule: typeof addModule };
    resume: ReturnType<typeof vi.fn>;
    createMediaStreamSource: ReturnType<typeof vi.fn>;
} = {
    sampleRate: 48000,
    destination: {},
    audioWorklet: { addModule },
    resume: vi.fn(),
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

    emitChunk(values: number[]) {
        const samples = new Float32Array(2048);
        samples.set(values);
        this.emit({ type: "chunk", samples, length: values.length });
        return samples;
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
        fakeContext.audioWorklet = { addModule };
        fakeContext.resume.mockReset().mockResolvedValue(undefined);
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

    it("rejects without throwing when AudioWorklet is missing", async () => {
        fakeContext.audioWorklet = undefined;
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
        expect(addModule).not.toHaveBeenCalled();
    });

    it("resumes the audio context when starting", async () => {
        const { startMicCapture } = await loadModule();
        await startMicCapture(stream);

        expect(fakeContext.resume).toHaveBeenCalled();
    });

    it("captures mono samples until stopped", async () => {
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        const node = FakeAudioWorkletNode.last;

        expect(node.name).toBe("mic-capture");
        expect(node.options).toEqual({ channelCount: 1, channelCountMode: "explicit" });
        expect(fakeContext.createMediaStreamSource).toHaveBeenCalledWith(stream);

        node.emit({ type: "start", frame: 96000 });
        node.emitChunk([1, 2]);
        const stopping = session.stop();
        expect(node.port.postMessage).toHaveBeenCalledWith({ type: "stop" }, []);
        node.emitChunk([3]);
        node.emit({ type: "end" });

        const capture = await stopping;
        expect(Array.from(capture.samples)).toEqual([1, 2, 3]);
        expect(capture.sampleRate).toBe(48000);
        expect(capture.startTime).toBe(2);
        expect(capture.complete).toBe(true);
        expect(source.disconnect).toHaveBeenCalled();
        expect(node.disconnect).toHaveBeenCalled();
        expect(node.port.close).toHaveBeenCalled();
        expect(session.stop()).toBe(stopping);
    });

    it("hands a copy of each chunk to the listener while capturing", async () => {
        const { startMicCapture } = await loadModule();
        const onChunk = vi.fn();
        await startMicCapture(stream, onChunk);
        const node = FakeAudioWorkletNode.last;

        node.emitChunk([1, 2]);
        node.emitChunk([3]);

        expect(onChunk.mock.calls.map(([samples, rate]) => [Array.from(samples), rate])).toEqual([
            [[1, 2], 48000],
            [[3], 48000],
        ]);
    });

    it("sends each chunk buffer back to the processor", async () => {
        const { startMicCapture } = await loadModule();
        await startMicCapture(stream);
        const node = FakeAudioWorkletNode.last;

        const samples = node.emitChunk([1]);

        expect(node.port.postMessage).toHaveBeenCalledWith({ type: "recycle", samples }, [
            samples.buffer,
        ]);
    });

    it("has no start time when no sound was received", async () => {
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        const stopping = session.stop();
        FakeAudioWorkletNode.last.emit({ type: "end" });

        expect((await stopping).startTime).toBeNull();
    });

    it("flags the capture as incomplete when the processor never answers", async () => {
        vi.useFakeTimers();
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        FakeAudioWorkletNode.last.emitChunk([1]);

        const stopping = session.stop();
        await vi.advanceTimersByTimeAsync(200);

        const capture = await stopping;
        expect(Array.from(capture.samples)).toEqual([1]);
        expect(capture.complete).toBe(false);
    });

    it("clears the stop timeout once the processor answers", async () => {
        vi.useFakeTimers();
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);

        const stopping = session.stop();
        FakeAudioWorkletNode.last.emit({ type: "end" });
        await stopping;

        expect(vi.getTimerCount()).toBe(0);
    });
});
