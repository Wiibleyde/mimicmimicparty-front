export type ClockSample = { rttMs: number; offsetMs: number };

/**
 * `rttMs` doit venir d'une horloge monotone (`performance.now()`), `receivedAt` de `Date.now()`.
 * Retourne `null` pour une mesure inexploitable (`serverTs` absent, RTT négatif).
 */
export function measureClockSample(
    rttMs: number,
    serverTs: number,
    receivedAt: number,
): ClockSample | null {
    if (!Number.isFinite(serverTs) || !(rttMs >= 0)) return null;
    return { rttMs, offsetMs: serverTs + rttMs / 2 - receivedAt };
}

export type ClockSync = {
    add: (sample: ClockSample) => void;
    isFull: () => boolean;
    offsetMs: () => number | null;
};

export function createClockSync(sampleCount: number): ClockSync {
    let samples: ClockSample[] = [];

    return {
        add(sample: ClockSample) {
            samples = [...samples, sample].slice(-sampleCount);
        },
        isFull() {
            return samples.length >= sampleCount;
        },
        offsetMs(): number | null {
            let best: ClockSample | null = null;
            for (const sample of samples) {
                if (!best || sample.rttMs < best.rttMs) best = sample;
            }
            return best?.offsetMs ?? null;
        },
    };
}
