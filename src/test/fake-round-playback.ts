import { vi } from "vitest";
import type { PlaybackAudioContext } from "@/lib/audio/buffer-playback";
import type { SoundLoader } from "@/lib/audio/sound-loader";

export const round = {
    id: "r1",
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: 10_000,
};

export function fakeAudioBuffer(duration: number, samples = new Float32Array([1, -1, 0.5, -0.5])) {
    return { duration, getChannelData: () => samples } as unknown as AudioBuffer;
}

export function fakeAudioContext() {
    const source = {
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
    } as unknown as AudioBufferSourceNode;
    const audioContext: PlaybackAudioContext = {
        currentTime: 5,
        baseLatency: 0,
        outputLatency: 0,
        destination: {} as AudioDestinationNode,
        createBufferSource: vi.fn(() => source),
        resume: vi.fn(() => Promise.resolve()),
    };
    return { ...audioContext, source };
}

export function deferredLoader() {
    let resolve: (buffer: AudioBuffer) => void = () => {};
    let reject: (error: Error) => void = () => {};
    const load = vi.fn(
        () =>
            new Promise<AudioBuffer>((res, rej) => {
                resolve = res;
                reject = rej;
            }),
    );
    return {
        loader: { load } satisfies SoundLoader,
        load,
        resolve: (buffer = fakeAudioBuffer(4)) => resolve(buffer),
        reject: (error = new Error("boom")) => reject(error),
    };
}
