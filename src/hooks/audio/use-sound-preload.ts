import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { sharedAudioContext } from "@/lib/audio/audio-context";
import { hasSabotage, sabotageBuffer } from "@/lib/audio/sabotage";
import { type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";
import { errorReporter } from "@/lib/sentry";
import type { PhaseRound, WheelRuleId } from "@/lib/ws/protocol";

const SLOW_AFTER_MS = 5_000;

export type SoundPreloadStatus = "loading" | "loaded" | "error";

export type SoundPreload = {
    roundId: string | null;
    status: SoundPreloadStatus;
    slow: boolean;
    retry: () => void;
};

type SoundPreloadOptions = {
    loader?: SoundLoader;
    slowAfterMs?: number;
    audioContext?: () => Pick<BaseAudioContext, "createBuffer">;
};

type PreloadState = { roundId: string | null; status: SoundPreloadStatus; slow: boolean };

export function useSoundPreload(
    round: (Pick<PhaseRound, "id" | "soundId" | "soundUrl"> & { rule?: WheelRuleId | null }) | null,
    {
        loader = soundLoader,
        slowAfterMs = SLOW_AFTER_MS,
        audioContext = sharedAudioContext,
    }: SoundPreloadOptions = {},
): SoundPreload {
    const [state, setState] = useState<PreloadState>({
        roundId: null,
        status: "loading",
        slow: false,
    });
    const [attempt, setAttempt] = useState(0);
    const roundId = round?.id ?? null;
    const soundId = round?.soundId ?? null;
    const soundUrl = round?.soundUrl ?? null;
    const rule = round?.rule ?? null;

    // biome-ignore lint/correctness/useExhaustiveDependencies: attempt relance le chargement après « Réessayer »
    useEffect(() => {
        if (!roundId) return;
        let cancelled = false;
        setState({ roundId, status: "loading", slow: false });
        const slowTimer = setTimeout(() => {
            setState((current) =>
                current.roundId === roundId ? { ...current, slow: true } : current,
            );
        }, slowAfterMs);
        const loading =
            soundId && soundUrl ? loader.load(soundId, apiUrl(soundUrl)) : Promise.resolve(null);
        loading.then(
            (buffer) => {
                if (buffer && rule && hasSabotage(rule) && !cancelled) {
                    sabotageBuffer(audioContext(), buffer, rule);
                }
                clearTimeout(slowTimer);
                if (!cancelled) setState({ roundId, status: "loaded", slow: false });
            },
            (error: unknown) => {
                clearTimeout(slowTimer);
                if (cancelled) return;
                setState({ roundId, status: "error", slow: false });
                errorReporter.warn("Sound preload failed", {
                    soundId: soundId ?? "none",
                    reason: error instanceof Error ? error.name : "unknown",
                });
            },
        );
        return () => {
            cancelled = true;
            clearTimeout(slowTimer);
        };
    }, [roundId, soundId, soundUrl, rule, attempt, loader, slowAfterMs, audioContext]);

    return { ...state, retry: () => setAttempt((value) => value + 1) };
}
