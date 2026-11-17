import { useEffect, useState } from "react";
import type { TakeStatus } from "@/hooks/use-take-timer";

type UseTakeWaveformParams = {
    status: TakeStatus;
    startedAt: number | null;
    maxSeconds: number;
    levels: number[];
    barCount: number;
};

export function useTakeWaveform({
    status,
    startedAt,
    maxSeconds,
    levels,
    barCount,
}: UseTakeWaveformParams) {
    const [bars, setBars] = useState<number[]>(() => Array(barCount).fill(0));

    useEffect(() => {
        if (status === "idle") setBars(Array(barCount).fill(0));
    }, [status, barCount]);

    useEffect(() => {
        if (status !== "recording" || startedAt === null) return;
        const progress = (Date.now() - startedAt) / 1000 / maxSeconds;
        const slot = Math.min(barCount - 1, Math.floor(progress * barCount));
        const peak = Math.max(0, ...levels);
        setBars((previous) =>
            previous[slot] >= peak
                ? previous
                : previous.map((value, index) => (index === slot ? peak : value)),
        );
    }, [status, startedAt, maxSeconds, levels, barCount]);

    return bars;
}
