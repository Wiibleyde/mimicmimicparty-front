import { useEffect, useState } from "react";
import { peaksFromBuffer } from "@/lib/audio/audio-peaks";

const emptyPeaks = (count: number) => Array.from({ length: count }, () => 0);

/** Retourne `count` valeurs normalisées entre 0 et 1, calculées en décodant le fichier. */
export function useAudioPeaks(src: string | null, count: number): number[] {
    const [peaks, setPeaks] = useState<number[]>(() => emptyPeaks(count));

    useEffect(() => {
        setPeaks(emptyPeaks(count));
        if (!src) return;

        let cancelled = false;
        const context = new AudioContext();

        fetch(src)
            .then((response) => response.arrayBuffer())
            .then((data) => context.decodeAudioData(data))
            .then((buffer) => {
                if (!cancelled) setPeaks(peaksFromBuffer(buffer, count));
            })
            .catch(() => {
                if (!cancelled) setPeaks(emptyPeaks(count));
            })
            .finally(() => {
                context.close();
            });

        return () => {
            cancelled = true;
        };
    }, [src, count]);

    return peaks;
}
