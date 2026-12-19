import { useEffect, useRef, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { sharedAudioContext } from "@/lib/audio/audio-context";
import { peaksFromBuffer } from "@/lib/audio/audio-peaks";
import { type PlaybackAudioContext, playBufferAtServerTime } from "@/lib/audio/buffer-playback";
import { sabotageBuffer } from "@/lib/audio/sabotage";
import { type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";
import { errorReporter } from "@/lib/sentry";
import type { PhaseRound, WheelRuleId } from "@/lib/ws/protocol";

export type RoundPlaybackStatus = "pending" | "playing" | "error";

export type RoundPlayback = {
    roundId: string | null;
    status: RoundPlaybackStatus;
    duration: number;
    currentTime: number;
    peaks: number[];
};

type RoundPlaybackOptions = {
    loader?: SoundLoader;
    audioContext?: PlaybackAudioContext;
    peakCount?: number;
};

type PlaybackState = {
    roundId: string | null;
    status: RoundPlaybackStatus;
    duration: number;
    peaks: number[];
};

const INITIAL_STATE: PlaybackState = {
    roundId: null,
    status: "pending",
    duration: 0,
    peaks: [],
};

const TICK_MS = 100;
const DEFAULT_PEAK_COUNT = 48;

export function useRoundPlayback(
    round:
        | (Pick<PhaseRound, "id" | "soundId" | "soundUrl" | "startAt"> & {
              rule: WheelRuleId | null;
          })
        | null,
    serverNow: () => number,
    {
        loader = soundLoader,
        audioContext = sharedAudioContext(),
        peakCount = DEFAULT_PEAK_COUNT,
    }: RoundPlaybackOptions = {},
): RoundPlayback {
    const [state, setState] = useState<PlaybackState>(INITIAL_STATE);
    const [currentTime, setCurrentTime] = useState(0);
    // Évite de rejouer l'effet (et d'annuler la promesse en cours) si l'appelant passe un
    // callback recréé à chaque rendu : seuls la manche, le son ou `startAt` relancent la lecture.
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;

    const roundId = round?.id ?? null;
    const soundId = round?.soundId ?? null;
    const soundUrl = round?.soundUrl ?? null;
    const startAt = round?.startAt ?? null;
    const rule = round?.rule ?? null;

    useEffect(() => {
        if (!roundId || startAt === null) return;
        setCurrentTime(0);

        if (!soundId || !soundUrl) {
            setState({ roundId, status: "playing", duration: 0, peaks: [] });
            return;
        }

        setState({ roundId, status: "pending", duration: 0, peaks: [] });
        let cancelled = false;
        let playingSource: AudioBufferSourceNode | null = null;

        loader.load(soundId, apiUrl(soundUrl)).then(
            (loaded) => {
                if (cancelled) return;
                const buffer = rule ? sabotageBuffer(audioContext, loaded, rule) : loaded;
                playingSource = playBufferAtServerTime(
                    audioContext,
                    buffer,
                    startAt,
                    serverNowRef.current(),
                );
                setState({
                    roundId,
                    status: "playing",
                    duration: buffer.duration,
                    peaks: peaksFromBuffer(buffer, peakCount),
                });
            },
            (error: unknown) => {
                if (cancelled) return;
                setState({ roundId, status: "error", duration: 0, peaks: [] });
                errorReporter.warn("Round playback failed", {
                    soundId,
                    reason: error instanceof Error ? error.name : "unknown",
                });
            },
        );

        return () => {
            cancelled = true;
            playingSource?.stop();
        };
    }, [roundId, soundId, soundUrl, startAt, rule, loader, audioContext, peakCount]);

    useEffect(() => {
        if (state.status !== "playing" || startAt === null) return;
        const tick = () => {
            const elapsed = Math.max(0, (serverNowRef.current() - startAt) / 1000);
            setCurrentTime(state.duration > 0 ? Math.min(elapsed, state.duration) : elapsed);
        };
        tick();
        const intervalId = setInterval(tick, TICK_MS);
        return () => clearInterval(intervalId);
    }, [state.status, state.duration, startAt]);

    return { ...state, currentTime };
}
