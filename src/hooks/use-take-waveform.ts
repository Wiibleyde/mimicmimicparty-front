import { useEffect, useState } from "react";
import type { TakeStatus } from "@/hooks/use-take-timer";

type UseTakeWaveformParams = {
    status: TakeStatus;
    levels: number[];
    barCount: number;
};

/** Reflète le micro en direct pendant la prise (même logique que `MicTest`), figé à l'arrêt. */
export function useTakeWaveform({ status, levels, barCount }: UseTakeWaveformParams) {
    const [bars, setBars] = useState<number[]>(() => Array(barCount).fill(0));

    useEffect(() => {
        if (status === "idle") setBars(Array(barCount).fill(0));
    }, [status, barCount]);

    useEffect(() => {
        if (status === "recording") setBars(levels);
    }, [status, levels]);

    return bars;
}
