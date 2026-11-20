import {
    MIC_CAPTURE_CHUNK_FRAMES,
    MIC_CAPTURE_PROCESSOR,
    type MicCaptureCommand,
    type MicCaptureMessage,
} from "./mic-capture-protocol";

declare class AudioWorkletProcessor {
    readonly port: MessagePort;
}
declare function registerProcessor(
    name: string,
    processorCtor: new () => AudioWorkletProcessor,
): void;
declare const currentFrame: number;

const POOL_SIZE = 4;

const createChunk = () => new Float32Array(MIC_CAPTURE_CHUNK_FRAMES);

class MicCaptureProcessor extends AudioWorkletProcessor {
    private pool: Float32Array<ArrayBuffer>[] = Array.from({ length: POOL_SIZE - 1 }, createChunk);
    private chunk = createChunk();
    private filled = 0;
    private started = false;
    private stopped = false;

    constructor() {
        super();
        this.port.onmessage = (event: MessageEvent<MicCaptureCommand>) => {
            const command = event.data;
            if (command.type === "recycle") {
                if (command.samples.length === MIC_CAPTURE_CHUNK_FRAMES) {
                    this.pool.push(command.samples);
                }
                return;
            }
            if (this.stopped) return;
            this.stopped = true;
            this.flush();
            this.post({ type: "end" });
        };
    }

    process(inputs: Float32Array[][]): boolean {
        if (this.stopped) return false;
        const channel = inputs[0]?.[0];
        if (!channel) return true;
        if (!this.started) {
            this.started = true;
            this.post({ type: "start", frame: currentFrame });
        }
        for (let index = 0; index < channel.length; index += 1) {
            this.chunk[this.filled] = channel[index];
            this.filled += 1;
            if (this.filled === MIC_CAPTURE_CHUNK_FRAMES) this.flush();
        }
        return true;
    }

    private flush() {
        if (this.filled === 0) return;
        const samples = this.chunk;
        const length = this.filled;
        // Le pool ne se vide que si la page tarde à renvoyer les buffers : on alloue en secours.
        this.chunk = this.pool.pop() ?? createChunk();
        this.filled = 0;
        this.post({ type: "chunk", samples, length }, [samples.buffer]);
    }

    private post(message: MicCaptureMessage, transfer: Transferable[] = []) {
        this.port.postMessage(message, transfer);
    }
}

registerProcessor(MIC_CAPTURE_PROCESSOR, MicCaptureProcessor);
