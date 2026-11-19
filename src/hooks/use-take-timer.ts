import { useCallback, useEffect, useState } from "react";

export type TakeStatus = "idle" | "recording" | "done";

const TICK_MS = 100;

export function useTakeTimer(
    maxSeconds: number,
    deadline: number | null = null,
    serverNow: () => number = Date.now,
) {
    const [status, setStatus] = useState<TakeStatus>("idle");
    const [startedAt, setStartedAt] = useState<number | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    const start = useCallback(() => {
        if (deadline !== null && serverNow() >= deadline) return;
        setStartedAt(Date.now());
        setElapsedSeconds(0);
        setStatus("recording");
    }, [deadline, serverNow]);

    useEffect(() => {
        if (status !== "idle" || deadline === null) return;
        const timeoutId = setTimeout(() => setStatus("done"), Math.max(0, deadline - serverNow()));
        return () => clearTimeout(timeoutId);
    }, [status, deadline, serverNow]);

    const stop = useCallback(() => {
        if (startedAt !== null) {
            setElapsedSeconds(Math.min((Date.now() - startedAt) / 1000, maxSeconds));
        }
        setStatus("done");
    }, [startedAt, maxSeconds]);

    const reset = useCallback(() => {
        setStartedAt(null);
        setElapsedSeconds(0);
        setStatus("idle");
    }, []);

    useEffect(() => {
        if (status !== "recording" || startedAt === null) return;
        const intervalId = setInterval(() => {
            const elapsed = (Date.now() - startedAt) / 1000;
            if (elapsed >= maxSeconds) {
                setElapsedSeconds(maxSeconds);
                setStatus("done");
                return;
            }
            if (deadline !== null && serverNow() >= deadline) {
                setElapsedSeconds(elapsed);
                setStatus("done");
                return;
            }
            setElapsedSeconds(elapsed);
        }, TICK_MS);
        return () => clearInterval(intervalId);
    }, [status, startedAt, maxSeconds, deadline, serverNow]);

    return { status, startedAt, elapsedSeconds, start, stop, reset };
}
