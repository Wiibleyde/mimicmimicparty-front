import {
    MIC_CAPTURE_PROCESSOR,
    type MicCaptureCommand,
    type MicCaptureMessage,
} from "./mic-capture-protocol";

// Globaux du AudioWorkletGlobalScope, absents de la lib DOM de TypeScript.
declare class AudioWorkletProcessor {
    readonly port: MessagePort;
}
declare function registerProcessor(
    name: string,
    processorCtor: new () => AudioWorkletProcessor,
): void;

const CHUNK_FRAMES = 2048;

class MicCaptureProcessor extends AudioWorkletProcessor {
    private chunk = new Float32Array(CHUNK_FRAMES);
    private filled = 0;
    private stopped = false;

    constructor() {
        super();
        this.port.onmessage = (event: MessageEvent<MicCaptureCommand>) => {
            if (event.data.type !== "stop" || this.stopped) return;
            this.stopped = true;
            this.flush();
            this.post({ type: "end" });
        };
    }

    process(inputs: Float32Array[][]): boolean {
        if (this.stopped) return false;
        const channel = inputs[0]?.[0];
        if (!channel) return true;
        let offset = 0;
        while (offset < channel.length) {
            const count = Math.min(channel.length - offset, CHUNK_FRAMES - this.filled);
            this.chunk.set(channel.subarray(offset, offset + count), this.filled);
            this.filled += count;
            offset += count;
            if (this.filled === CHUNK_FRAMES) this.flush();
        }
        return true;
    }

    private flush() {
        if (this.filled === 0) return;
        const samples = this.chunk.slice(0, this.filled);
        this.filled = 0;
        this.post({ type: "chunk", samples }, [samples.buffer]);
    }

    private post(message: MicCaptureMessage, transfer: Transferable[] = []) {
        this.port.postMessage(message, transfer);
    }
}

registerProcessor(MIC_CAPTURE_PROCESSOR, MicCaptureProcessor);
