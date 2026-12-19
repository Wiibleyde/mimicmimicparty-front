import { useEffect, useRef, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { sharedAudioContext } from "@/lib/audio/audio-context";
import type { PlaybackAudioContext } from "@/lib/audio/buffer-playback";
import { playSequenceAtServerTime, replayPositionMs } from "@/lib/audio/replay-playback";
import { type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";
import { errorReporter } from "@/lib/sentry";
import type { ReplayState, ReplayTake } from "@/lib/ws/protocol";

const TICK_MS = 100;

type ReplayBuffers = { takeUrl: string; original: AudioBuffer | null; take: AudioBuffer };

type ReplayPlaybackOptions = {
    take: ReplayTake;
    state: ReplayState | null;
    serverNow: () => number;
    takeLoader: SoundLoader;
    originalLoader?: SoundLoader;
    audioContext?: PlaybackAudioContext;
};

/** Son original puis imitation, positionnés sur l'horloge du serveur. */
export function useReplayPlayback({
    take: { soundId, soundUrl, takeUrl },
    state,
    serverNow,
    takeLoader,
    originalLoader = soundLoader,
    audioContext = sharedAudioContext(),
}: ReplayPlaybackOptions) {
    const [loaded, setLoaded] = useState<ReplayBuffers | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const [now, setNow] = useState(serverNow);
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;

    useEffect(() => {
        let cancelled = false;
        setFailedUrl(null);
        Promise.all([
            soundId && soundUrl ? originalLoader.load(soundId, apiUrl(soundUrl)) : null,
            takeLoader.load(takeUrl, apiUrl(takeUrl)),
        ]).then(
            ([original, take]) => {
                if (!cancelled) setLoaded({ takeUrl, original, take });
            },
            (error: unknown) => {
                if (cancelled) return;
                setFailedUrl(takeUrl);
                errorReporter.warn("Replay loading failed", {
                    reason: error instanceof Error ? error.name : "unknown",
                });
            },
        );
        return () => {
            cancelled = true;
        };
    }, [soundId, soundUrl, takeUrl, originalLoader, takeLoader]);

    const buffers = loaded?.takeUrl === takeUrl ? loaded : null;
    const originalMs = (buffers?.original?.duration ?? 0) * 1000;
    const durationMs = originalMs + (buffers?.take.duration ?? 0) * 1000;
    const startAt = state?.startAt ?? null;
    const startPositionMs = state?.positionMs ?? 0;

    useEffect(() => {
        if (!buffers || startAt === null) return;
        const { original, take } = buffers;
        return playSequenceAtServerTime(
            audioContext,
            original ? [original, take] : [take],
            { startAt, positionMs: startPositionMs },
            serverNowRef.current(),
        );
    }, [buffers, startAt, startPositionMs, audioContext]);

    useEffect(() => {
        if (startAt === null) return;
        const tick = () => setNow(serverNowRef.current());
        tick();
        const intervalId = setInterval(tick, TICK_MS);
        return () => clearInterval(intervalId);
    }, [startAt]);

    const positionMs = Math.min(
        replayPositionMs({ startAt, positionMs: startPositionMs }, now),
        durationMs,
    );
    return {
        status: failedUrl === takeUrl ? "error" : buffers ? "loaded" : "loading",
        playing: startAt !== null && positionMs < durationMs,
        positionMs,
        originalMs,
        durationMs,
        takeMs: durationMs - originalMs,
    } as const;
}
