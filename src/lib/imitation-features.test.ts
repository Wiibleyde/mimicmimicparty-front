import { describe, expect, it } from "vitest";
import { featureSignals } from "@/test/feature-signals";
import {
    extractImitationFeatures,
    IMITATION_HOP_MS,
    imitationSubmittedMessage,
    MAX_IMITATION_DURATION_MS,
} from "./imitation-features";
import { extractFeatures, MIN_ONSET_GAP_MS } from "./sound-features";

const WS_PAYLOAD_MAX_BYTES = 16 * 1024;
const ROUND_ID = "0b7e2429-9b5b-4844-83a1-ec353260dce0";

const [glide] = featureSignals();

describe("extractImitationFeatures", () => {
    it("keeps one pitch frame out of two and the same onsets", () => {
        const analysis = extractFeatures(glide.samples, glide.sampleRate);
        const features = extractImitationFeatures(glide);

        expect(features).toEqual({
            ...analysis,
            hopMs: IMITATION_HOP_MS,
            pitch: analysis.pitch.filter((_, index) => index % 2 === 0),
        });
    });

    it("respects the limits checked by the back schema", () => {
        const features = extractImitationFeatures(glide);
        if (!features) throw new Error("features expected");
        const maxFrames = Math.floor(features.durationMs / features.hopMs) + 1;

        expect(features.pitch.length).toBeLessThanOrEqual(maxFrames);
        expect(features.onsets.length).toBeLessThanOrEqual(maxFrames);
        features.onsets.forEach((onset, index) => {
            expect(onset).toBeLessThanOrEqual(features.durationMs);
            if (index > 0) {
                expect(onset - (features.onsets[index - 1] ?? 0)).toBeGreaterThanOrEqual(
                    MIN_ONSET_GAP_MS,
                );
            }
        });
    });

    it("cuts a take longer than the maximum duration", () => {
        const sampleRate = 8_000;
        const samples = new Float32Array(((MAX_IMITATION_DURATION_MS + 4_000) / 1000) * sampleRate);
        const features = extractImitationFeatures({ samples, sampleRate });

        expect(features?.durationMs).toBe(MAX_IMITATION_DURATION_MS);
        expect(features?.pitch.length).toBeLessThanOrEqual(
            MAX_IMITATION_DURATION_MS / IMITATION_HOP_MS + 1,
        );
    });

    it("returns null for an empty capture", () => {
        expect(extractImitationFeatures({ samples: new Float32Array(), sampleRate: 48_000 })).toBe(
            null,
        );
    });
});

describe("imitationSubmittedMessage", () => {
    it("stays under the WebSocket payload limit for the longest and busiest take", () => {
        const frames = MAX_IMITATION_DURATION_MS / IMITATION_HOP_MS + 1;
        const message = imitationSubmittedMessage(ROUND_ID, {
            version: 1,
            sampleRate: 16_000,
            hopMs: IMITATION_HOP_MS,
            durationMs: MAX_IMITATION_DURATION_MS,
            pitch: Array.from({ length: frames }, () => 127.99),
            onsets: Array.from(
                { length: MAX_IMITATION_DURATION_MS / MIN_ONSET_GAP_MS },
                (_, index) => MAX_IMITATION_DURATION_MS - index * MIN_ONSET_GAP_MS,
            ).reverse(),
        });

        const bytes = new TextEncoder().encode(JSON.stringify(message)).length;
        expect(bytes).toBeLessThan(WS_PAYLOAD_MAX_BYTES);
    });
});
