import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { MicCaptureMessage } from "./mic-capture-protocol";

type Processor = {
    port: { onmessage: ((event: { data: unknown }) => void) | null };
    process: (inputs: Float32Array[][]) => boolean;
};

let ProcessorCtor: new () => Processor;
let registeredName: string;
let posted: MicCaptureMessage[];

class FakeAudioWorkletProcessor {
    port = {
        onmessage: null,
        postMessage: (message: MicCaptureMessage) => posted.push(message),
    };
}

const quantum = (start: number, length = 128) =>
    Float32Array.from({ length }, (_, index) => start + index);

const stop = (processor: Processor) => processor.port.onmessage?.({ data: { type: "stop" } });

const chunks = () =>
    posted.flatMap((message) => (message.type === "chunk" ? [Array.from(message.samples)] : []));

describe("mic capture processor", () => {
    beforeAll(async () => {
        vi.stubGlobal("AudioWorkletProcessor", FakeAudioWorkletProcessor);
        vi.stubGlobal("registerProcessor", (name: string, ctor: new () => Processor) => {
            registeredName = name;
            ProcessorCtor = ctor;
        });
        await import("./mic-capture-processor");
        vi.unstubAllGlobals();
    });

    beforeEach(() => {
        posted = [];
    });

    it("registers under the shared processor name", () => {
        expect(registeredName).toBe("mic-capture");
    });

    it("posts a chunk every 2048 frames", () => {
        const processor = new ProcessorCtor();
        for (let index = 0; index < 16; index += 1) {
            expect(processor.process([[quantum(index * 128)]])).toBe(true);
        }

        expect(chunks()).toEqual([Array.from({ length: 2048 }, (_, index) => index)]);
    });

    it("flushes the partial chunk then ends on stop", () => {
        const processor = new ProcessorCtor();
        processor.process([[quantum(0)]]);
        stop(processor);

        expect(chunks()).toEqual([Array.from(quantum(0))]);
        expect(posted.at(-1)).toEqual({ type: "end" });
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
        stop(processor);
        stop(processor);

        expect(posted).toEqual([{ type: "end" }]);
    });
});
