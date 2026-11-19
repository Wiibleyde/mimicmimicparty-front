import { DEFAULT_MAX_ERROR_SEMITONES, type PitchScore, scorePitch } from "@/lib/scoring/pitch";
import { DEFAULT_TOLERANCE_MS, type RhythmScore, scoreRhythm } from "@/lib/scoring/rhythm";
import { scoreTake, type TakeScore } from "@/lib/scoring/take";
import { DEFAULT_YIN_THRESHOLD } from "@/lib/sound-features";
import type { SoundFeatures } from "@/lib/ws/protocol";

export type LabParams = {
    maxErrorSemitones: number;
    toleranceMs: number;
    yinThreshold: number;
};

export const DEFAULT_LAB_PARAMS: LabParams = {
    maxErrorSemitones: DEFAULT_MAX_ERROR_SEMITONES,
    toleranceMs: DEFAULT_TOLERANCE_MS,
    yinThreshold: DEFAULT_YIN_THRESHOLD,
};

export type LabScore = { take: TakeScore; pitch: PitchScore | null; rhythm: RhythmScore | null };

export function scoreLabTrial(
    reference: SoundFeatures,
    imitation: SoundFeatures,
    params: LabParams,
): LabScore {
    const pitch = { maxErrorSemitones: params.maxErrorSemitones };
    const rhythm = { toleranceMs: params.toleranceMs };
    return {
        take: scoreTake(reference, imitation, { pitch, rhythm }),
        pitch: scorePitch(reference, imitation, pitch),
        rhythm: scoreRhythm(reference, imitation, rhythm),
    };
}

const LAB_TRIAL_VERSION = 1;

export type LabTrial = {
    version: typeof LAB_TRIAL_VERSION;
    recordedAt: string;
    sound: { id: string; name: string };
    params: LabParams;
    reference: SoundFeatures;
    imitation: SoundFeatures;
    score: TakeScore;
};

export function labTrial(
    sound: LabTrial["sound"],
    reference: SoundFeatures,
    imitation: SoundFeatures,
    params: LabParams,
    recordedAt: Date,
): LabTrial {
    return {
        version: LAB_TRIAL_VERSION,
        recordedAt: recordedAt.toISOString(),
        sound,
        params,
        reference,
        imitation,
        score: scoreLabTrial(reference, imitation, params).take,
    };
}

export class InvalidLabTrialError extends Error {
    constructor(reason: string) {
        super(`Fichier d'essai invalide : ${reason}`);
        this.name = "InvalidLabTrialError";
    }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

const isFeatures = (value: unknown): value is SoundFeatures =>
    isRecord(value) &&
    typeof value.hopMs === "number" &&
    value.hopMs > 0 &&
    typeof value.durationMs === "number" &&
    Array.isArray(value.pitch) &&
    value.pitch.every((pitch) => pitch === null || typeof pitch === "number") &&
    Array.isArray(value.onsets) &&
    value.onsets.every((onset) => typeof onset === "number");

const isParams = (value: unknown): value is LabParams =>
    isRecord(value) &&
    typeof value.maxErrorSemitones === "number" &&
    value.maxErrorSemitones > 0 &&
    typeof value.toleranceMs === "number" &&
    value.toleranceMs > 0 &&
    typeof value.yinThreshold === "number" &&
    value.yinThreshold > 0 &&
    value.yinThreshold < 1;

export function parseLabTrial(text: string): LabTrial {
    let value: unknown;
    try {
        value = JSON.parse(text);
    } catch {
        throw new InvalidLabTrialError("JSON illisible");
    }
    if (!isRecord(value) || value.version !== LAB_TRIAL_VERSION) {
        throw new InvalidLabTrialError(`version attendue ${LAB_TRIAL_VERSION}`);
    }
    const { sound } = value;
    if (!isRecord(sound) || typeof sound.id !== "string" || typeof sound.name !== "string") {
        throw new InvalidLabTrialError("son manquant");
    }
    if (!isParams(value.params)) throw new InvalidLabTrialError("réglages manquants ou invalides");
    if (!isFeatures(value.reference) || !isFeatures(value.imitation)) {
        throw new InvalidLabTrialError("features manquantes");
    }
    return value as LabTrial;
}
