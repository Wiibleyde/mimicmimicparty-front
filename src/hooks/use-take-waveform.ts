import { useEffect, useState } from "react";
import type { TakeStatus } from "@/hooks/use-take-timer";

type UseTakeWaveformParams = {
    status: TakeStatus;
    progress: number;
    level: number;
    barCount: number;
};

export function useTakeWaveform({ status, progress, level, barCount }: UseTakeWaveformParams) {
    const [bars, setBars] = useState<number[]>(() => Array(barCount).fill(0));

    useEffect(() => {
        if (status === "idle") setBars(Array(barCount).fill(0));
    }, [status, barCount]);

    useEffect(() => {
        if (status !== "recording") return;
        const slot = Math.min(barCount - 1, Math.floor(progress * barCount));
        setBars((previous) =>
            previous[slot] >= level
                ? previous
                : previous.map((value, index) => (index === slot ? level : value)),
        );
    }, [status, progress, level, barCount]);

    return bars;
}
