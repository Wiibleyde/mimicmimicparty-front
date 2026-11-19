export type FeatureSignal = { name: string; sampleRate: number; samples: Float32Array };

function glide(sampleRate: number, durationS: number, noiseLevel: number): Float32Array {
    const samples = new Float32Array(Math.round(sampleRate * durationS));
    let phase = 0;
    let seed = 1;
    for (let i = 0; i < samples.length; i++) {
        const t = i / sampleRate;
        phase += (2 * Math.PI * 220 * 2 ** (t / durationS)) / sampleRate;
        seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31;
        const noise = (seed / 2 ** 31 - 0.5) * noiseLevel;
        const envelope = t % 0.3 < 0.2 ? 0.5 : 0.02;
        samples[i] = envelope * Math.sin(phase) + noise;
    }
    return samples;
}

export const featureSignals = (): FeatureSignal[] => [
    { name: "glide-48k", sampleRate: 48_000, samples: glide(48_000, 1.2, 0) },
    { name: "noisy-glide-44k", sampleRate: 44_100, samples: glide(44_100, 1, 0.05) },
    { name: "glide-12k", sampleRate: 12_000, samples: glide(12_000, 0.6, 0) },
];
