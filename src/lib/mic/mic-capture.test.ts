import { describe, expect, it, vi } from "vitest";
import { FakeAudioWorkletNode, installMicCaptureFakes } from "@/test/fake-mic-capture";

vi.mock("./mic-capture-processor.ts?worker&url", () => ({ default: "/processor.js" }));
vi.mock("@/lib/audio/audio-context", () => ({ sharedAudioContext: () => fakes.context }));

const fakes = installMicCaptureFakes();
const stream = {} as MediaStream;

const loadModule = async () => {
    vi.resetModules();
    return import("./mic-capture");
};

describe("mic capture session", () => {
    it("resumes the audio context when starting", async () => {
        const { startMicCapture } = await loadModule();
        await startMicCapture(stream);

        expect(fakes.context.resume).toHaveBeenCalled();
    });

    it("captures mono samples until stopped", async () => {
        const { startMicCapture } = await loadModule();
        const session = await startMicCapture(stream);
        const node = FakeAudioWorkletNode.last;

        expect(node.name).toBe("mic-capture");
        expect(node.options).toEqual({ channelCount: 1, channelCountMode: "explicit" });
        expect(fakes.context.createMediaStreamSource).toHaveBeenCalledWith(stream);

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
        expect(fakes.source.disconnect).toHaveBeenCalled();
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
