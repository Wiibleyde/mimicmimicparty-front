import { peaksFromBuffer } from "@/lib/audio/audio-peaks";

export type ReferenceTimeline = {
    peaks: number[];
    /** Instants des attaques, en fraction de l'axe de la prise (0 à 1). */
    onsets: number[];
};

export function takeProgress(elapsedSeconds: number, maxSeconds: number): number {
    return maxSeconds > 0 ? Math.min(Math.max(elapsedSeconds / maxSeconds, 0), 1) : 0;
}

/**
 * Place le son à imiter sur l'axe de la prise : il commence avec elle et n'en occupe que
 * la part correspondant à sa durée. `slotCount` est le nombre de barres de l'axe.
 */
export function buildReferenceTimeline(
    buffer: AudioBuffer,
    onsetsMs: number[],
    maxSeconds: number,
    slotCount: number,
): ReferenceTimeline | null {
    const axisSeconds = Math.max(maxSeconds, buffer.duration);
    if (!(axisSeconds > 0) || !(buffer.duration > 0)) return null;
    const peakCount = Math.max(1, Math.round((buffer.duration / axisSeconds) * slotCount));
    return {
        peaks: peaksFromBuffer(buffer, peakCount),
        onsets: onsetsMs.map((ms) => ms / 1000 / axisSeconds),
    };
}
