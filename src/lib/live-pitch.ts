import { extractFeatures } from "@/lib/sound-features";

export type LivePitchPoint = { timeMs: number; midi: number | null };

export type LivePitchTrack = {
    push: (chunk: Float32Array, sampleRate: number) => void;
    points: () => readonly LivePitchPoint[];
};

// Une trame YIN lit environ 21 ms de signal avant son instant : il faut ce recul avant le bloc.
const LOOKBACK_MS = 25;
const SMOOTHING_POINTS = 5;
// Même seuil que le silence de `extractFeatures`, mais relatif au bloc le plus fort de la prise
// (comme l'analyse finale) et non à la seule fenêtre analysée.
const SILENCE_RATIO = 0.03;

function rms(samples: Float32Array): number {
    let sum = 0;
    for (const value of samples) sum += value * value;
    return Math.sqrt(sum / samples.length);
}

function median(values: number[]): number {
    const sorted = values.toSorted((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1
        ? (sorted[middle] ?? 0)
        : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

function keepLast(previous: Float32Array, chunk: Float32Array, length: number): Float32Array {
    const window = new Float32Array(Math.min(length, previous.length + chunk.length));
    const fromPrevious = window.length - chunk.length;
    if (fromPrevious > 0) window.set(previous.subarray(previous.length - fromPrevious));
    window.set(
        chunk.subarray(Math.max(0, chunk.length - window.length)),
        Math.max(0, fromPrevious),
    );
    return window;
}

/**
 * Un point par bloc de capture, daté depuis le premier échantillon de la prise. Le pitch est celui
 * de l'extraction du scoring (YIN), lissé par une médiane glissante contre les sauts d'octave isolés.
 */
export function createLivePitchTrack(): LivePitchTrack {
    const points: LivePitchPoint[] = [];
    const recent: number[] = [];
    let window: Float32Array = new Float32Array(0);
    let receivedFrames = 0;
    let loudestRms = 0;

    const voicedPitch = (chunk: Float32Array, sampleRate: number): number[] => {
        const chunkRms = rms(chunk);
        loudestRms = Math.max(loudestRms, chunkRms);
        if (chunkRms < loudestRms * SILENCE_RATIO) return [];
        const { pitch, hopMs } = extractFeatures(window, sampleRate);
        const chunkStartMs = ((window.length - chunk.length) / sampleRate) * 1000;
        return pitch
            .slice(Math.max(0, Math.floor(chunkStartMs / hopMs)))
            .filter((midi): midi is number => midi !== null);
    };

    return {
        points: () => points,
        push(chunk, sampleRate) {
            if (chunk.length === 0) return;
            window = keepLast(
                window,
                chunk,
                chunk.length + Math.round((LOOKBACK_MS / 1000) * sampleRate),
            );
            receivedFrames += chunk.length;
            const timeMs = (receivedFrames / sampleRate) * 1000;
            const voiced = voicedPitch(chunk, sampleRate);
            if (voiced.length === 0) {
                recent.length = 0;
                points.push({ timeMs, midi: null });
                return;
            }
            recent.push(median(voiced));
            if (recent.length > SMOOTHING_POINTS) recent.shift();
            points.push({ timeMs, midi: median(recent) });
        },
    };
}
