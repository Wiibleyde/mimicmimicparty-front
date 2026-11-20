import { FEATURES_SAMPLE_RATE } from "@/lib/sound-features";

export function renderedTone(length: number): Float32Array {
    return Float32Array.from({ length }, (_, i) => {
        const t = i / FEATURES_SAMPLE_RATE;
        return (t % 0.3 < 0.2 ? 0.5 : 0.02) * Math.sin(2 * Math.PI * 330 * t);
    });
}

export const resampledLength = (samples: Float32Array, sampleRate: number) =>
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

export class FakeOfflineAudioContext {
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
