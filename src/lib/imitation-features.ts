import type { MicCapture } from "@/lib/mic-capture";
import { extractFeatures } from "@/lib/sound-features";
import type { ClientMessage, SoundFeatures } from "@/lib/ws/protocol";

export const IMITATION_HOP_MS = 20;
export const MAX_IMITATION_DURATION_MS = 16_000;

export function extractImitationFeatures({
    samples,
    sampleRate,
}: Pick<MicCapture, "samples" | "sampleRate">): SoundFeatures | null {
    const maxSamples = Math.floor((MAX_IMITATION_DURATION_MS / 1000) * sampleRate);
    const features = extractFeatures(samples.subarray(0, maxSamples), sampleRate);
    if (features.durationMs === 0) return null;
    const step = IMITATION_HOP_MS / features.hopMs;
    return {
        ...features,
        hopMs: IMITATION_HOP_MS,
        pitch: features.pitch.filter((_, index) => index % step === 0),
    };
}

export function imitationSubmittedMessage(roundId: string, features: SoundFeatures): ClientMessage {
    return { type: "imitation_submitted", payload: { roundId, features } };
}
