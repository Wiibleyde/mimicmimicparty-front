import type { WheelRuleId } from "@/lib/ws/protocol";

type Sabotage = (samples: Float32Array, sampleRate: number) => Float32Array;

const SATURATION_DRIVE = 8;
const ECHO_DELAY_SECONDS = 0.22;
const ECHO_FEEDBACK = 0.55;
const ECHO_REPEATS = 3;
const TRANSPOSE_RATIO = 1.5;
const GRAIN_SECONDS = 0.06;
const CHOP_ON_SECONDS = 0.18;
const CHOP_PERIOD_SECONDS = 0.3;
const CHOP_FADE_SECONDS = 0.005;
const FART_POSITIONS = [0.2, 0.6];
const FART_SECONDS = 0.45;
const FART_START_HZ = 95;
const FART_END_HZ = 55;
const FART_FLUTTER_HZ = 7;
const FART_FLUTTER_DEPTH = 0.15;
const FART_PULSE_WIDTH = 0.3;
const FART_GAIN = 0.6;

function limit(samples: Float32Array): Float32Array {
    const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    return peak > 1 ? samples.map((sample) => sample / peak) : samples;
}

const saturate: Sabotage = (samples) => {
    const norm = Math.tanh(SATURATION_DRIVE);
    return samples.map((sample) => Math.tanh(SATURATION_DRIVE * sample) / norm);
};

const echo: Sabotage = (samples, sampleRate) => {
    const out = Float32Array.from(samples);
    const delay = Math.round(ECHO_DELAY_SECONDS * sampleRate);
    for (let repeat = 1; repeat <= ECHO_REPEATS; repeat++) {
        const gain = ECHO_FEEDBACK ** repeat;
        const offset = repeat * delay;
        for (let i = offset; i < out.length; i++) out[i] += gain * (samples[i - offset] ?? 0);
    }
    return limit(out);
};

/** Fenêtres de Hann à 50 % de recouvrement, lues plus vite : plus aigu, sans changer la durée. */
const transpose: Sabotage = (samples, sampleRate) => {
    const out = new Float32Array(samples.length);
    const grain = Math.round(GRAIN_SECONDS * sampleRate);
    const hop = Math.max(1, Math.floor(grain / 2));
    for (let start = 0; start < samples.length; start += hop) {
        for (let i = 0; i < grain && start + i < samples.length; i++) {
            const weight = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / grain);
            const position = start + i * TRANSPOSE_RATIO;
            const index = Math.floor(position);
            const before = samples[index] ?? 0;
            const after = samples[index + 1] ?? 0;
            out[start + i] += weight * (before + (after - before) * (position - index));
        }
    }
    return out;
};

const chopGain = (seconds: number) => {
    const position = seconds % CHOP_PERIOD_SECONDS;
    if (position >= CHOP_ON_SECONDS) return 0;
    return Math.min(
        1,
        position / CHOP_FADE_SECONDS,
        (CHOP_ON_SECONDS - position) / CHOP_FADE_SECONDS,
    );
};

const chop: Sabotage = (samples, sampleRate) =>
    samples.map((sample, i) => sample * chopGain(i / sampleRate));

const fart: Sabotage = (samples, sampleRate) => {
    const out = Float32Array.from(samples);
    const length = Math.round(FART_SECONDS * sampleRate);
    for (const at of FART_POSITIONS) {
        const start = Math.round(at * samples.length);
        let phase = 0;
        for (let i = 0; i < length && start + i < out.length; i++) {
            const progress = i / length;
            const flutter =
                1 + FART_FLUTTER_DEPTH * Math.sin(2 * Math.PI * FART_FLUTTER_HZ * (i / sampleRate));
            phase +=
                ((FART_START_HZ + (FART_END_HZ - FART_START_HZ) * progress) * flutter) / sampleRate;
            const pulse =
                phase % 1 < FART_PULSE_WIDTH ? 1 : -FART_PULSE_WIDTH / (1 - FART_PULSE_WIDTH);
            out[start + i] += FART_GAIN * Math.sqrt(Math.sin(Math.PI * progress)) * pulse;
        }
    }
    return limit(out);
};

const SABOTAGES: Partial<Record<WheelRuleId, Sabotage>> = {
    saturated: saturate,
    echo,
    transposed: transpose,
    chopped: chop,
    fart,
};

export function sabotageSamples(
    rule: WheelRuleId,
    samples: Float32Array,
    sampleRate: number,
): Float32Array {
    return SABOTAGES[rule]?.(samples, sampleRate) ?? samples;
}

const sabotaged = new WeakMap<AudioBuffer, Map<WheelRuleId, AudioBuffer>>();

/**
 * Copie sabotée de `buffer`, calculée une fois par son et par règle : le buffer d'origine reste
 * dans le cache du chargeur, intact. Le préchargement l'appelle pendant la roue, pour que la
 * lecture de l'écoute ne fasse pas le calcul juste avant de démarrer.
 */
export function sabotageBuffer(
    context: Pick<BaseAudioContext, "createBuffer">,
    buffer: AudioBuffer,
    rule: WheelRuleId,
): AudioBuffer {
    if (!SABOTAGES[rule]) return buffer;
    const byRule = sabotaged.get(buffer) ?? new Map<WheelRuleId, AudioBuffer>();
    sabotaged.set(buffer, byRule);
    const cached = byRule.get(rule);
    if (cached) return cached;
    const out = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
        const samples = sabotageSamples(rule, buffer.getChannelData(channel), buffer.sampleRate);
        out.getChannelData(channel).set(samples);
    }
    byRule.set(rule, out);
    return out;
}

export const hasSabotage = (rule: WheelRuleId) => SABOTAGES[rule] !== undefined;
