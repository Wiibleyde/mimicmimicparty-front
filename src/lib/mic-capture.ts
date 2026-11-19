import { sharedAudioContext } from "@/lib/audio-context";
import processorUrl from "@/lib/mic-capture-processor.ts?worker&url";
import {
    MIC_CAPTURE_PROCESSOR,
    type MicCaptureCommand,
    type MicCaptureMessage,
} from "@/lib/mic-capture-protocol";

export type MicCapture = { samples: Float32Array; sampleRate: number };

export type MicCaptureSession = { stop: () => Promise<MicCapture> };

const STOP_TIMEOUT_MS = 200;

let workletLoading: Promise<void> | null = null;

export function loadMicCaptureWorklet(): Promise<void> {
    if (!workletLoading) {
        const loading = sharedAudioContext().audioWorklet.addModule(processorUrl);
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

export async function startMicCapture(stream: MediaStream): Promise<MicCaptureSession> {
    const context = sharedAudioContext();
    await loadMicCaptureWorklet();

    const source = context.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(context, MIC_CAPTURE_PROCESSOR, {
        channelCount: 1,
        channelCountMode: "explicit",
    });
    const chunks: Float32Array[] = [];
    let onEnd = () => {};
    const ended = new Promise<void>((resolve) => {
        onEnd = resolve;
    });
    node.port.onmessage = (event: MessageEvent<MicCaptureMessage>) => {
        if (event.data.type === "chunk") chunks.push(event.data.samples);
        else onEnd();
    };
    // Relié à la destination pour que le graphe appelle `process()` dans tous les navigateurs.
    // Le processor n'écrit rien sur sa sortie : seul du silence est joué.
    source.connect(node).connect(context.destination);

    let stopping: Promise<MicCapture> | null = null;
    const stop = () => {
        stopping ??= (async () => {
            node.port.postMessage({ type: "stop" } satisfies MicCaptureCommand);
            // Contexte suspendu : le processor peut ne jamais répondre, on garde ce qui est reçu.
            await Promise.race([
                ended,
                new Promise((resolve) => setTimeout(resolve, STOP_TIMEOUT_MS)),
            ]);
            source.disconnect();
            node.disconnect();
            node.port.close();
            return { samples: concat(chunks), sampleRate: context.sampleRate };
        })();
        return stopping;
    };

    return { stop };
}
