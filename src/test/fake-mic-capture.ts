import { afterEach, beforeEach, vi } from "vitest";
import type { MicCaptureMessage } from "@/lib/mic/mic-capture-protocol";

export class FakeAudioWorkletNode {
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

/**
 * Faux `AudioContext` et `AudioWorkletNode` pour `mic-capture`. À appeler au niveau du fichier de
 * test : les hooks `beforeEach`/`afterEach` remettent les doublures à zéro. Le fichier doit
 * moquer `@/lib/audio/audio-context` pour renvoyer `context`.
 */
export function installMicCaptureFakes() {
    const addModule = vi.fn<(url: string) => Promise<void>>();
    const source = { connect: vi.fn(), disconnect: vi.fn() };
    const context: {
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

    beforeEach(() => {
        addModule.mockReset().mockResolvedValue(undefined);
        context.audioWorklet = { addModule };
        context.resume.mockReset().mockResolvedValue(undefined);
        source.connect.mockReset().mockImplementation((node) => ({
            connect: () => node,
        }));
        vi.stubGlobal("AudioWorkletNode", FakeAudioWorkletNode);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    return { addModule, source, context };
}
