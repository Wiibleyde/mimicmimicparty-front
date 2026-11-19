import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMicLevel } from "@/hooks/use-mic-level";
import { useTakeCapture } from "@/hooks/use-take-capture";
import { useTakeTimer } from "@/hooks/use-take-timer";
import { useTakeWaveform } from "@/hooks/use-take-waveform";
import { createLivePitchTrack } from "@/lib/live-pitch";

/** Orchestre micro, chrono et waveform d'une prise (voir `prise-joueur.md`). */
export function useTakeRecording(
    maxSeconds: number,
    barCount: number,
    deadline: number | null = null,
    serverNow: () => number = Date.now,
) {
    const { status, startedAt, elapsedSeconds, start, stop, reset } = useTakeTimer(
        maxSeconds,
        deadline,
        serverNow,
    );
    const mic = useMicLevel(barCount);
    const waveform = useTakeWaveform({
        status,
        startedAt,
        maxSeconds,
        levels: mic.levels,
        barCount,
    });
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

    // Micro perdu pendant la prise : on l'annule pour que le joueur puisse la relancer.
    useEffect(() => {
        if (status === "recording" && mic.status !== "granted") reset();
    }, [status, mic.status, reset]);

    return {
        status,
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
        onStop: stop,
    };
}
