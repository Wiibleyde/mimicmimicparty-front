import { useCallback, useEffect, useRef, useState } from "react";
import type { TakeStatus } from "@/lib/take/take-status";

type UseTakeWaveformParams = {
    status: TakeStatus;
    startedAt: number | null;
    maxSeconds: number;
    barCount: number;
};

export function useTakeWaveform({
    status,
    startedAt,
    maxSeconds,
    barCount,
}: UseTakeWaveformParams) {
    const [bars, setBars] = useState<number[]>(() => Array(barCount).fill(0));
    const barsRef = useRef(bars);

    const updateBars = useCallback((next: number[]) => {
        barsRef.current = next;
        setBars(next);
    }, []);

    useEffect(() => {
        if (status === "idle") updateBars(Array(barCount).fill(0));
    }, [status, barCount, updateBars]);

    /** Appelé à chaque image : ne redessine l'écran que si la barre en cours monte. */
    const addLevels = (levels: number[]) => {
        if (status !== "recording" || startedAt === null) return;
        const progress = (Date.now() - startedAt) / 1000 / maxSeconds;
        const slot = Math.min(barCount - 1, Math.floor(progress * barCount));
        const peak = Math.max(0, ...levels);
        if (barsRef.current[slot] >= peak) return;
        updateBars(barsRef.current.map((value, index) => (index === slot ? peak : value)));
    };

    return { bars, addLevels };
}
