import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { MicCaptureCommand, MicCaptureMessage } from "./mic-capture-protocol";

type Processor = {
    port: { onmessage: ((event: { data: MicCaptureCommand }) => void) | null };
    process: (inputs: Float32Array[][]) => boolean;
};

type Posted = { message: MicCaptureMessage; transfer: Transferable[] };

let ProcessorCtor: new () => Processor;
let registeredName: string;
let posted: Posted[];

class FakeAudioWorkletProcessor {
    port = {
        onmessage: null,
        postMessage: (message: MicCaptureMessage, transfer: Transferable[] = []) =>
            posted.push({ message, transfer }),
    };
}

const quantum = (start: number, length = 128) =>
    Float32Array.from({ length }, (_, index) => start + index);

const feed = (processor: Processor, frames: number, quantumFrames = 128) => {
    for (let start = 0; start < frames; start += quantumFrames) {
        processor.process([[quantum(start, Math.min(quantumFrames, frames - start))]]);
    }
};

const send = (processor: Processor, command: MicCaptureCommand) =>
    processor.port.onmessage?.({ data: command });

const chunkMessages = () =>
    posted.flatMap(({ message, transfer }) =>
        message.type === "chunk" ? [{ ...message, transfer }] : [],
    );

const chunkValues = () =>
    chunkMessages().map(({ samples, length }) => Array.from(samples.subarray(0, length)));

const range = (start: number, end: number) =>
    Array.from({ length: end - start }, (_, index) => start + index);

describe("mic capture processor", () => {
    beforeAll(async () => {
        vi.stubGlobal("AudioWorkletProcessor", FakeAudioWorkletProcessor);
        vi.stubGlobal("registerProcessor", (name: string, ctor: new () => Processor) => {
            registeredName = name;
            ProcessorCtor = ctor;
        });
        await import("./mic-capture-processor");
    });

    beforeEach(() => {
        posted = [];
        vi.stubGlobal("currentFrame", 0);
    });

    it("registers under the shared processor name", () => {
        expect(registeredName).toBe("mic-capture");
    });

    it("posts a chunk every 2048 frames", () => {
        const processor = new ProcessorCtor();
        feed(processor, 2048);

        expect(chunkValues()).toEqual([range(0, 2048)]);
    });

    it("cuts chunks at 2048 frames when quanta do not divide it", () => {
        const processor = new ProcessorCtor();
        feed(processor, 2100, 100);

        expect(chunkValues()).toEqual([range(0, 2048)]);
        send(processor, { type: "stop" });
        expect(chunkValues()).toEqual([range(0, 2048), range(2048, 2100)]);
    });

    it("transfers the chunk buffer instead of copying it", () => {
        const processor = new ProcessorCtor();
        feed(processor, 2048);

        const [chunk] = chunkMessages();
        expect(chunk.transfer).toEqual([chunk.samples.buffer]);
    });

    it("reuses the buffers sent back by the page", () => {
        const processor = new ProcessorCtor();
        for (let round = 0; round < 4; round += 1) {
            const before = posted.length;
            feed(processor, 2048 * 3);
            for (const { message } of posted.slice(before)) {
                if (message.type === "chunk") {
                    send(processor, { type: "recycle", samples: message.samples });
                }
            }
        }

        expect(chunkMessages()).toHaveLength(12);
        expect(new Set(chunkMessages().map(({ samples }) => samples)).size).toBe(4);
    });

    it("ignores a recycled buffer of the wrong size", () => {
        const processor = new ProcessorCtor();
        const wrong = new Float32Array(10);
        send(processor, { type: "recycle", samples: wrong });
        feed(processor, 2048 * 5);

        for (const { samples } of chunkMessages()) expect(samples).not.toBe(wrong);
    });

    it("reports the frame of the first captured sample once", () => {
        const processor = new ProcessorCtor();
        processor.process([[]]);
        vi.stubGlobal("currentFrame", 4096);
        feed(processor, 256);

        expect(posted.filter(({ message }) => message.type === "start")).toEqual([
            { message: { type: "start", frame: 4096 }, transfer: [] },
        ]);
        expect(posted[0].message.type).toBe("start");
    });

    it("flushes the partial chunk then ends on stop", () => {
        const processor = new ProcessorCtor();
        feed(processor, 128);
        send(processor, { type: "stop" });

        expect(chunkValues()).toEqual([range(0, 128)]);
        expect(posted.at(-1)?.message).toEqual({ type: "end" });
        expect(processor.process([[quantum(128)]])).toBe(false);
    });

    it("keeps running without input channels", () => {
        const processor = new ProcessorCtor();

        expect(processor.process([[]])).toBe(true);
        expect(processor.process([])).toBe(true);
        expect(posted).toEqual([]);
    });

    it("ignores a second stop", () => {
        const processor = new ProcessorCtor();
        send(processor, { type: "stop" });
        send(processor, { type: "stop" });

        expect(posted.map(({ message }) => message)).toEqual([{ type: "end" }]);
    });
});
