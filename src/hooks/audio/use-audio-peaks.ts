import { useEffect, useState } from "react";
import { peaksFromBuffer } from "@/lib/audio/audio-peaks";
import { type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";

const emptyPeaks = (count: number) => Array.from({ length: count }, () => 0);

type AudioPeaksOptions = {
    /** Clé du cache de `loader`, l'URL par défaut. */
    soundId?: string | null;
    loader?: SoundLoader;
};

/** Retourne `count` valeurs normalisées entre 0 et 1, calculées en décodant le fichier. */
export function useAudioPeaks(
    src: string | null,
    count: number,
    { soundId = null, loader = soundLoader }: AudioPeaksOptions = {},
): number[] {
    const [peaks, setPeaks] = useState<number[]>(() => emptyPeaks(count));

    useEffect(() => {
        setPeaks(emptyPeaks(count));
        if (!src) return;

        let cancelled = false;
        loader
            .load(soundId ?? src, src)
            .then((buffer) => {
                if (!cancelled) setPeaks(peaksFromBuffer(buffer, count));
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, [src, count, soundId, loader]);

    return peaks;
}
