import { useEffect, useState } from "react";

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
                const samples = buffer.getChannelData(0);
                const blockSize = Math.max(1, Math.floor(samples.length / count));
                const raw = Array.from({ length: count }, (_, i) => {
                    let max = 0;
                    const end = Math.min(samples.length, (i + 1) * blockSize);
                    for (let j = i * blockSize; j < end; j++) {
                        max = Math.max(max, Math.abs(samples[j]));
                    }
                    return max;
                });
                const highest = Math.max(...raw, Number.EPSILON);
                if (!cancelled) setPeaks(raw.map((value) => value / highest));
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
