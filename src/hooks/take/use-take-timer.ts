import { useCallback, useEffect, useState } from "react";
import { TAKE_COUNTDOWN_SECONDS } from "@/lib/take/take-countdown";

export type TakeStatus = "idle" | "countdown" | "recording" | "done";

const TICK_MS = 100;

export function useTakeTimer(
    maxSeconds: number,
    deadline: number | null = null,
    serverNow: () => number = Date.now,
) {
    const [status, setStatus] = useState<TakeStatus>("idle");
    const [startedAt, setStartedAt] = useState<number | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [countdown, setCountdown] = useState(TAKE_COUNTDOWN_SECONDS);

    const start = useCallback(() => {
        if (deadline !== null && serverNow() >= deadline) return;
        setCountdown(TAKE_COUNTDOWN_SECONDS);
        setElapsedSeconds(0);
        setStatus("countdown");
    }, [deadline, serverNow]);

    useEffect(() => {
        if (status !== "countdown") return;
        const countdownStartedAt = Date.now();
        const intervalId = setInterval(() => {
            const left = TAKE_COUNTDOWN_SECONDS - (Date.now() - countdownStartedAt) / 1000;
            if (deadline !== null && serverNow() >= deadline) {
                setStatus("done");
            } else if (left <= 0) {
                setStartedAt(Date.now());
                setStatus("recording");
            } else {
                setCountdown(Math.ceil(left));
            }
        }, TICK_MS);
        return () => clearInterval(intervalId);
    }, [status, deadline, serverNow]);

    useEffect(() => {
        if ((status !== "idle" && status !== "countdown") || deadline === null) return;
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

    return {
        status,
        countdown: status === "countdown" ? countdown : null,
        startedAt,
        elapsedSeconds,
        start,
        stop,
        reset,
    };
}
