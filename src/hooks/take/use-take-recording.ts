import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMicLevelListener } from "@/hooks/mic/use-mic-level";
import { createLivePitchTrack } from "@/lib/take/live-pitch";
import { useTakeCapture } from "./use-take-capture";
import { useTakeTimer } from "./use-take-timer";
import { useTakeWaveform } from "./use-take-waveform";

/** Orchestre micro, chrono et waveform d'une prise (voir `prise-joueur.md`). */
export function useTakeRecording(
    maxSeconds: number,
    barCount: number,
    deadline: number | null = null,
    serverNow: () => number = Date.now,
) {
    const { status, countdown, startedAt, elapsedSeconds, start, stop, reset } = useTakeTimer(
        maxSeconds,
        deadline,
        serverNow,
    );
    const { bars: waveform, addLevels } = useTakeWaveform({
        status,
        startedAt,
        maxSeconds,
        barCount,
    });
    const mic = useMicLevelListener(barCount, addLevels);
    const [startRequested, setStartRequested] = useState(false);

    // biome-ignore lint/correctness/useExhaustiveDependencies: une piste neuve à chaque prise (nouveau `startedAt`)
    const pitchTrack = useMemo(() => createLivePitchTrack(), [startedAt]);
    const pitchTrackRef = useRef(pitchTrack);
    pitchTrackRef.current = pitchTrack;
    const onChunk = useCallback(
        (samples: Float32Array, sampleRate: number) =>
            pitchTrackRef.current.push(samples, sampleRate),
        [],
    );
    const capture = useTakeCapture(mic.stream, status, onChunk);

    const { stream, setEnabled } = mic;
    useEffect(() => {
        if (!stream) return;
        setEnabled(status === "recording");
        return () => setEnabled(false);
    }, [status, stream, setEnabled]);

    useEffect(() => {
        if (!startRequested) return;
        if (mic.status === "granted") {
            start();
            setStartRequested(false);
        } else if (mic.status === "denied" || mic.status === "error") {
            setStartRequested(false);
        }
    }, [startRequested, mic.status, start]);

    // Micro perdu pendant le décompte ou la prise : on l'annule pour que le joueur puisse la relancer.
    useEffect(() => {
        const running = status === "countdown" || status === "recording";
        if (running && mic.status !== "granted") reset();
    }, [status, mic.status, reset]);

    return {
        status,
        countdown,
        elapsedSeconds,
        capture,
        pitchTrack,
        waveform,
        errorMessage: mic.errorMessage,
        starting: startRequested || mic.status === "prompting",
        onStart: () => {
            setStartRequested(true);
            mic.request();
        },
        onStop: status === "countdown" ? reset : stop,
    };
}
