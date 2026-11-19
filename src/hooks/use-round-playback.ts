import { useEffect, useRef, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { sharedAudioContext } from "@/lib/audio-context";
import { peaksFromBuffer } from "@/lib/audio-peaks";
import { errorReporter } from "@/lib/sentry";
import { type SoundLoader, soundLoader } from "@/lib/sound-loader";
import type { PhaseRound } from "@/lib/ws/protocol";

export type RoundPlaybackStatus = "pending" | "playing" | "error";

export type RoundPlayback = {
    roundId: string | null;
    status: RoundPlaybackStatus;
    duration: number;
    currentTime: number;
    peaks: number[];
};

export type PlaybackAudioContext = Pick<
    AudioContext,
    | "currentTime"
    | "baseLatency"
    | "outputLatency"
    | "destination"
    | "createBufferSource"
    | "resume"
>;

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

export function useRoundPlayback(
    round: Pick<PhaseRound, "id" | "soundId" | "soundUrl" | "startAt"> | null,
    serverNow: () => number,
    {
        loader = soundLoader,
        audioContext = sharedAudioContext(),
        peakCount = 48,
    }: RoundPlaybackOptions = {},
): RoundPlayback {
    const [state, setState] = useState<PlaybackState>(INITIAL_STATE);
    const [currentTime, setCurrentTime] = useState(0);
    const scheduledRoundIdRef = useRef<string | null>(null);
    // Évite de rejouer l'effet (et d'annuler la promesse en cours) si l'appelant passe un
    // callback recréé à chaque rendu : seul un changement de manche doit relancer la lecture.
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;

    const roundId = round?.id ?? null;
    const soundId = round?.soundId ?? null;
    const soundUrl = round?.soundUrl ?? null;
    const startAt = round?.startAt ?? null;

    useEffect(() => {
        if (!roundId || startAt === null || scheduledRoundIdRef.current === roundId) return;
        scheduledRoundIdRef.current = roundId;
        setCurrentTime(0);

        if (!soundId || !soundUrl) {
            setState({ roundId, status: "playing", duration: 0, peaks: [] });
            return;
        }

        setState({ roundId, status: "pending", duration: 0, peaks: [] });
        let cancelled = false;

        loader.load(soundId, apiUrl(soundUrl)).then(
            (buffer) => {
                if (cancelled) return;
                audioContext.resume().catch(() => undefined);
                const source = audioContext.createBufferSource();
                source.buffer = buffer;
                source.connect(audioContext.destination);
                // Compense le délai entre la commande start() et le son réellement audible.
                const latencySec = audioContext.outputLatency || audioContext.baseLatency || 0;
                const delaySec = (startAt - serverNowRef.current()) / 1000;
                const target = audioContext.currentTime + delaySec - latencySec;
                source.start(Math.max(audioContext.currentTime, target));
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
        };
    }, [roundId, soundId, soundUrl, startAt, loader, audioContext, peakCount]);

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
