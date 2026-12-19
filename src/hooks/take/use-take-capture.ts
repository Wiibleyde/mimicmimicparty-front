import { useEffect, useRef, useState } from "react";
import {
    AudioWorkletUnsupportedError,
    loadMicCaptureWorklet,
    type MicCapture,
    type MicChunkListener,
    startMicCapture,
} from "@/lib/mic/mic-capture";
import { errorReporter } from "@/lib/sentry";
import {
    MediaRecorderUnsupportedError,
    startTakeRecorder,
    type TakeAudio,
    type TakeRecorderSession,
} from "@/lib/take/take-recorder";
import type { TakeStatus } from "@/lib/take/take-status";

/** `pcm` sert à l'analyse, `audio` (fichier encodé) au reveal. `null` si leur capture a échoué. */
export type TakeCapture = { pcm: MicCapture | null; audio: TakeAudio | null };

const reportFailure = (error: unknown) => {
    if (
        error instanceof AudioWorkletUnsupportedError ||
        error instanceof MediaRecorderUnsupportedError
    ) {
        errorReporter.warn(error.message);
    } else {
        errorReporter.capture(error);
    }
    return null;
};

const startRecorder = (stream: MediaStream): TakeRecorderSession | null => {
    try {
        return startTakeRecorder(stream);
    } catch (error) {
        return reportFailure(error);
    }
};

export function useTakeCapture(
    stream: MediaStream | null,
    status: TakeStatus,
    onChunk?: MicChunkListener,
): TakeCapture | null {
    const [capture, setCapture] = useState<TakeCapture | null>(null);
    const pendingCapture = useRef<Promise<TakeCapture> | null>(null);
    const onChunkRef = useRef(onChunk);
    onChunkRef.current = onChunk;

    useEffect(() => {
        loadMicCaptureWorklet().catch(() => undefined);
    }, []);

    useEffect(() => {
        if (status !== "recording" || !stream) return;
        const session = startMicCapture(stream, (samples, sampleRate) =>
            onChunkRef.current?.(samples, sampleRate),
        );
        // L'échec est remonté à la fin de la prise : sans ce `catch`, il le serait aussi tout de suite.
        session.catch(() => undefined);
        const recorder = startRecorder(stream);
        return () => {
            const pcm = session.then((started) => started.stop()).catch(reportFailure);
            const audio = recorder ? recorder.stop().catch(reportFailure) : null;
            pendingCapture.current = Promise.all([pcm, audio]).then(([pcm, audio]) => ({
                pcm,
                audio,
            }));
        };
    }, [status, stream]);

    useEffect(() => {
        if (status !== "done") {
            if (status === "idle") pendingCapture.current = null;
            setCapture(null);
            return;
        }
        const pending = pendingCapture.current;
        pendingCapture.current = null;
        if (!pending) return;
        let cancelled = false;
        pending.then((result) => {
            if (!cancelled) setCapture(result);
        });
        return () => {
            cancelled = true;
        };
    }, [status]);

    return capture;
}
