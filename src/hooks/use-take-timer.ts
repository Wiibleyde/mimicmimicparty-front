import { useCallback, useEffect, useRef, useState } from "react";

export type TakeStatus = "idle" | "recording" | "done";

const TICK_MS = 100;

export function useTakeTimer(maxSeconds: number) {
    const [status, setStatus] = useState<TakeStatus>("idle");
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const startedAtRef = useRef(0);

    const start = useCallback(() => {
        startedAtRef.current = Date.now();
        setElapsedSeconds(0);
        setStatus("recording");
    }, []);

    const stop = useCallback(() => setStatus("done"), []);

    useEffect(() => {
        if (status !== "recording") return;
        const intervalId = setInterval(() => {
            const elapsed = (Date.now() - startedAtRef.current) / 1000;
            if (elapsed >= maxSeconds) {
                setElapsedSeconds(maxSeconds);
                setStatus("done");
                return;
            }
            setElapsedSeconds(elapsed);
        }, TICK_MS);
        return () => clearInterval(intervalId);
    }, [status, maxSeconds]);

    return { status, elapsedSeconds, start, stop };
}
