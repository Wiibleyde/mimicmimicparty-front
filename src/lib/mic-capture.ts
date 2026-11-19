import { sharedAudioContext } from "@/lib/audio-context";
import processorUrl from "@/lib/mic-capture-processor.ts?worker&url";
import {
    MIC_CAPTURE_PROCESSOR,
    type MicCaptureCommand,
    type MicCaptureMessage,
} from "@/lib/mic-capture-protocol";

/**
 * `startTime` : instant du premier échantillon en secondes sur l'horloge de l'`AudioContext`
 * (`null` si aucun son n'a été reçu). `complete` : `false` si le processor n'a pas confirmé la fin,
 * la fin de la prise peut alors manquer.
 */
export type MicCapture = {
    samples: Float32Array;
    sampleRate: number;
    startTime: number | null;
    complete: boolean;
};

export type MicCaptureSession = { stop: () => Promise<MicCapture> };

export type MicChunkListener = (samples: Float32Array, sampleRate: number) => void;

export class AudioWorkletUnsupportedError extends Error {
    constructor() {
        super("AudioWorklet is not supported");
        this.name = "AudioWorkletUnsupportedError";
    }
}

const STOP_TIMEOUT_MS = 200;

let workletLoading: Promise<void> | null = null;

const addCaptureModule = async () => {
    const context = sharedAudioContext();
    if (!context.audioWorklet || typeof AudioWorkletNode === "undefined") {
        throw new AudioWorkletUnsupportedError();
    }
    await context.audioWorklet.addModule(processorUrl);
};

export function loadMicCaptureWorklet(): Promise<void> {
    if (!workletLoading) {
        const loading = addCaptureModule();
        workletLoading = loading;
        loading.catch(() => {
            if (workletLoading === loading) workletLoading = null;
        });
    }
    return workletLoading;
}

const concat = (chunks: Float32Array[]) => {
    const samples = new Float32Array(chunks.reduce((total, chunk) => total + chunk.length, 0));
    let offset = 0;
    for (const chunk of chunks) {
        samples.set(chunk, offset);
        offset += chunk.length;
    }
    return samples;
};

const send = (node: AudioWorkletNode, command: MicCaptureCommand, transfer: Transferable[] = []) =>
    node.port.postMessage(command, transfer);

export async function startMicCapture(
    stream: MediaStream,
    onChunk?: MicChunkListener,
): Promise<MicCaptureSession> {
    await loadMicCaptureWorklet();
    const context = sharedAudioContext();
    context.resume().catch(() => undefined);

    const source = context.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(context, MIC_CAPTURE_PROCESSOR, {
        channelCount: 1,
        channelCountMode: "explicit",
    });
    const chunks: Float32Array[] = [];
    let startFrame: number | null = null;
    let onEnd = () => {};
    const ended = new Promise<void>((resolve) => {
        onEnd = resolve;
    });
    node.port.onmessage = (event: MessageEvent<MicCaptureMessage>) => {
        const message = event.data;
        if (message.type === "start") {
            startFrame = message.frame;
        } else if (message.type === "chunk") {
            const chunk = message.samples.slice(0, message.length);
            chunks.push(chunk);
            send(node, { type: "recycle", samples: message.samples }, [message.samples.buffer]);
            onChunk?.(chunk, context.sampleRate);
        } else {
            onEnd();
        }
    };
    // Relié à la destination pour que le graphe appelle `process()` dans tous les navigateurs.
    // Le processor n'écrit rien sur sa sortie : seul du silence est joué.
    source.connect(node).connect(context.destination);

    const waitForEnd = () =>
        new Promise<boolean>((resolve) => {
            const timeoutId = setTimeout(() => resolve(false), STOP_TIMEOUT_MS);
            ended.then(() => {
                clearTimeout(timeoutId);
                resolve(true);
            });
        });

    let stopping: Promise<MicCapture> | null = null;
    const stop = () => {
        stopping ??= (async () => {
            send(node, { type: "stop" });
            const complete = await waitForEnd();
            source.disconnect();
            node.disconnect();
            node.port.close();
            return {
                samples: concat(chunks),
                sampleRate: context.sampleRate,
                startTime: startFrame === null ? null : startFrame / context.sampleRate,
                complete,
            };
        })();
        return stopping;
    };

    return { stop };
}
