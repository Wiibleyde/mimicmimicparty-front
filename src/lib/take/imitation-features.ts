import type { MicCapture } from "@/lib/mic/mic-capture";
import { errorReporter } from "@/lib/sentry";
import { extractFeatures, FEATURES_SAMPLE_RATE, type FeatureOptions } from "@/lib/sound-features";
import type { ClientMessage, SoundFeatures } from "@/lib/ws/protocol";

export const IMITATION_HOP_MS = 20;
export const MAX_IMITATION_DURATION_MS = 16_000;

const WAV_HEADER_BYTES = 44;
const WAVE_FORMAT_IEEE_FLOAT = 3;

function encodeFloatWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
    const dataBytes = samples.length * 4;
    const wav = new ArrayBuffer(WAV_HEADER_BYTES + dataBytes);
    const view = new DataView(wav);
    const writeTag = (offset: number, tag: string) => {
        for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
    };
    writeTag(0, "RIFF");
    view.setUint32(4, WAV_HEADER_BYTES - 8 + dataBytes, true);
    writeTag(8, "WAVE");
    writeTag(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, WAVE_FORMAT_IEEE_FLOAT, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 32, true);
    writeTag(36, "data");
    view.setUint32(40, dataBytes, true);
    new Float32Array(wav, WAV_HEADER_BYTES).set(samples);
    return wav;
}

// `decodeAudioData` rééchantillonne avec un filtre anti-repliement, contrairement à un
// `AudioBufferSourceNode` (interpolation linéaire dans Chrome) : voir analyse-imitation.md.
async function resampleForAnalysis(
    samples: Float32Array,
    sampleRate: number,
): Promise<Float32Array> {
    if (sampleRate === FEATURES_SAMPLE_RATE) return samples;
    const context = new OfflineAudioContext(1, 1, FEATURES_SAMPLE_RATE);
    const decoded = await context.decodeAudioData(encodeFloatWav(samples, sampleRate));
    return decoded.getChannelData(0);
}

async function analyze(
    samples: Float32Array,
    sampleRate: number,
    options: FeatureOptions,
): Promise<SoundFeatures> {
    try {
        const resampled = await resampleForAnalysis(samples, sampleRate);
        return extractFeatures(resampled, FEATURES_SAMPLE_RATE, options);
    } catch (error) {
        errorReporter.warn("Imitation resampling unavailable, using the built-in resampler", {
            reason: error instanceof Error ? error.name : "unknown",
        });
        return extractFeatures(samples, sampleRate, options);
    }
}

/** `options` ne sert qu'à la page de test du scoring : en partie, les réglages par défaut du back. */
export async function extractImitationFeatures(
    { samples, sampleRate }: Pick<MicCapture, "samples" | "sampleRate">,
    options: FeatureOptions = {},
): Promise<SoundFeatures | null> {
    const maxSamples = Math.floor((MAX_IMITATION_DURATION_MS / 1000) * sampleRate);
    const take = samples.subarray(0, maxSamples);
    if (take.length === 0) return null;
    const features = await analyze(take, sampleRate, options);
    if (features.durationMs === 0) return null;
    const step = IMITATION_HOP_MS / features.hopMs;
    if (!Number.isInteger(step)) {
        throw new Error(`hopMs ${features.hopMs} does not divide ${IMITATION_HOP_MS}`);
    }
    return {
        ...features,
        hopMs: IMITATION_HOP_MS,
        pitch: features.pitch.filter((_, index) => index % step === 0),
    };
}

export function imitationSubmittedMessage(roundId: string, features: SoundFeatures): ClientMessage {
    return { type: "imitation_submitted", payload: { roundId, features } };
}
