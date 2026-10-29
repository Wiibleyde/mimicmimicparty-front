export type ClockSample = { rttMs: number; offsetMs: number };

export function measureClockSample(
    sentAt: number,
    serverTs: number,
    receivedAt: number,
): ClockSample {
    const rttMs = receivedAt - sentAt;
    return { rttMs, offsetMs: serverTs + rttMs / 2 - receivedAt };
}

export function createClockSync(sampleCount: number) {
    let samples: ClockSample[] = [];

    return {
        add(sample: ClockSample) {
            samples = [...samples, sample].slice(-sampleCount);
        },
        reset() {
            samples = [];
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
