export type RetryCountdown = {
    start: (delayMs: number) => void;
    stop: () => void;
};

const RETRY_COUNTDOWN_TICK_MS = 250;

/** Délai exponentiel plafonné, avec jitter pour éviter que tous les clients se reconnectent en même temps. */
export function reconnectDelayMs(
    attempt: number,
    baseDelayMs: number,
    maxDelayMs: number,
    random: () => number = Math.random,
): number {
    const delay = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
    return delay / 2 + random() * (delay / 2);
}

export function createRetryCountdown(
    onRetryIn: (retryInMs: number | null) => void,
): RetryCountdown {
    let timer: ReturnType<typeof setInterval> | undefined;

    return {
        start(delayMs) {
            const nextAttemptAt = Date.now() + delayMs;
            onRetryIn(delayMs);
            timer = setInterval(() => {
                onRetryIn(Math.max(0, nextAttemptAt - Date.now()));
            }, RETRY_COUNTDOWN_TICK_MS);
        },
        stop() {
            clearInterval(timer);
            timer = undefined;
            onRetryIn(null);
        },
    };
}
