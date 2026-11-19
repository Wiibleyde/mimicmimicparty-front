import { useEffect, useRef, useState } from "react";
import type { TakeStatus } from "@/hooks/use-take-timer";
import {
    AudioWorkletUnsupportedError,
    loadMicCaptureWorklet,
    type MicCapture,
    startMicCapture,
} from "@/lib/mic-capture";
import { errorReporter } from "@/lib/sentry";

export function useTakeCapture(stream: MediaStream | null, status: TakeStatus): MicCapture | null {
    const [capture, setCapture] = useState<MicCapture | null>(null);
    const pendingCapture = useRef<Promise<MicCapture | null> | null>(null);

    useEffect(() => {
        loadMicCaptureWorklet().catch(() => undefined);
    }, []);

    useEffect(() => {
        if (status !== "recording" || !stream) return;
        const session = startMicCapture(stream);
        return () => {
            pendingCapture.current = session
                .then((started) => started.stop())
                .catch((error: unknown) => {
                    if (error instanceof AudioWorkletUnsupportedError) {
                        errorReporter.warn(error.message);
                    } else {
                        errorReporter.capture(error);
                    }
                    return null;
                });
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
