import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { errorReporter } from "@/lib/sentry";
import { featureSignals } from "@/test/feature-signals";
import {
    extractImitationFeatures,
    IMITATION_HOP_MS,
    imitationSubmittedMessage,
    MAX_IMITATION_DURATION_MS,
} from "./imitation-features";
import { extractFeatures, FEATURES_SAMPLE_RATE, MIN_ONSET_GAP_MS } from "./sound-features";

const WS_PAYLOAD_MAX_BYTES = 16 * 1024;
const ROUND_ID = "0b7e2429-9b5b-4844-83a1-ec353260dce0";

const [glide] = featureSignals();

const toHop20 = (features: ReturnType<typeof extractFeatures>) => ({
    ...features,
    hopMs: IMITATION_HOP_MS,
    pitch: features.pitch.filter((_, index) => index % 2 === 0),
});

function renderedTone(length: number): Float32Array {
    return Float32Array.from({ length }, (_, i) => {
        const t = i / FEATURES_SAMPLE_RATE;
        return (t % 0.3 < 0.2 ? 0.5 : 0.02) * Math.sin(2 * Math.PI * 330 * t);
    });
}

const resampledLength = (samples: Float32Array, sampleRate: number) =>
    Math.round((samples.length * FEATURES_SAMPLE_RATE) / sampleRate);

type DecodedWav = { format: number; channels: number; sampleRate: number; samples: Float32Array };

const readWav = (wav: ArrayBuffer): DecodedWav => {
    const view = new DataView(wav);
    return {
        format: view.getUint16(20, true),
        channels: view.getUint16(22, true),
        sampleRate: view.getUint32(24, true),
        samples: new Float32Array(wav, 44, view.getUint32(40, true) / 4),
    };
};

class FakeOfflineAudioContext {
    static instances: FakeOfflineAudioContext[] = [];
    static failDecoding = false;
    readonly sampleRate: number;
    decoded: DecodedWav | null = null;

    constructor(_channels: number, _length: number, sampleRate: number) {
        this.sampleRate = sampleRate;
        FakeOfflineAudioContext.instances.push(this);
    }

    async decodeAudioData(wav: ArrayBuffer) {
        if (FakeOfflineAudioContext.failDecoding) throw new DOMException("bad", "EncodingError");
        this.decoded = readWav(wav);
        const rendered = renderedTone(
            resampledLength(this.decoded.samples, this.decoded.sampleRate),
        );
        return { sampleRate: this.sampleRate, getChannelData: () => rendered };
    }
}

describe("extractImitationFeatures", () => {
    beforeEach(() => {
        FakeOfflineAudioContext.instances = [];
        FakeOfflineAudioContext.failDecoding = false;
        vi.stubGlobal("OfflineAudioContext", FakeOfflineAudioContext);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it("has the browser decode the take as a WAV at 16 kHz before the analysis", async () => {
        const features = await extractImitationFeatures(glide);

        const [context] = FakeOfflineAudioContext.instances;
        expect(context?.sampleRate).toBe(FEATURES_SAMPLE_RATE);
        expect(context?.decoded).toEqual({
            format: 3,
            channels: 1,
            sampleRate: glide.sampleRate,
            samples: glide.samples,
        });
        const rendered = renderedTone(resampledLength(glide.samples, glide.sampleRate));
        expect(features).toEqual(toHop20(extractFeatures(rendered, FEATURES_SAMPLE_RATE)));
    });

    it("keeps one pitch frame out of two, the same onsets and the same duration", async () => {
        const analysis = extractFeatures(
            renderedTone(resampledLength(glide.samples, glide.sampleRate)),
            FEATURES_SAMPLE_RATE,
        );
        const features = await extractImitationFeatures(glide);

        expect(features?.pitch).toHaveLength(Math.ceil(analysis.pitch.length / 2));
        expect(features?.pitch[1]).toBe(analysis.pitch[2]);
        expect(features?.onsets).toEqual(analysis.onsets);
        expect(features?.durationMs).toBe(analysis.durationMs);
    });

    it("does not resample a take already at 16 kHz", async () => {
        const samples = renderedTone(FEATURES_SAMPLE_RATE);
        const features = await extractImitationFeatures({
            samples,
            sampleRate: FEATURES_SAMPLE_RATE,
        });

        expect(FakeOfflineAudioContext.instances).toHaveLength(0);
        expect(features).toEqual(toHop20(extractFeatures(samples, FEATURES_SAMPLE_RATE)));
    });

    it.each([
        ["OfflineAudioContext is missing", () => vi.unstubAllGlobals()],
        [
            "decoding fails",
            () => {
                FakeOfflineAudioContext.failDecoding = true;
            },
        ],
    ])("falls back to the built-in resampler when %s", async (_case, breakResampling) => {
        breakResampling();
        const warn = vi.spyOn(errorReporter, "warn").mockImplementation(() => undefined);

        const features = await extractImitationFeatures(glide);

        expect(features).toEqual(toHop20(extractFeatures(glide.samples, glide.sampleRate)));
        expect(warn).toHaveBeenCalledOnce();
    });

    it("respects the limits checked by the back schema", async () => {
        const features = await extractImitationFeatures(glide);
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

    it("cuts a take longer than the maximum duration", async () => {
        const sampleRate = 8_000;
        const samples = new Float32Array(((MAX_IMITATION_DURATION_MS + 4_000) / 1000) * sampleRate);
        const features = await extractImitationFeatures({ samples, sampleRate });

        expect(features?.durationMs).toBe(MAX_IMITATION_DURATION_MS);
        expect(features?.pitch.length).toBeLessThanOrEqual(
            MAX_IMITATION_DURATION_MS / IMITATION_HOP_MS + 1,
        );
    });

    it("returns null for an empty capture", async () => {
        await expect(
            extractImitationFeatures({ samples: new Float32Array(), sampleRate: 48_000 }),
        ).resolves.toBeNull();
        expect(FakeOfflineAudioContext.instances).toHaveLength(0);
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
