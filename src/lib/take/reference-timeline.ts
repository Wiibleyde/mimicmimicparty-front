import { peaksFromBuffer } from "@/lib/audio/audio-peaks";

export type ReferenceTimeline = {
    peaks: number[];
    /** Nombre de barres de l'axe de la prise ; `peaks` en occupe le début. */
    slotCount: number;
    /** Instants des attaques, en fraction de l'axe de la prise (0 à 1). */
    onsets: number[];
};

export function takeProgress(elapsedSeconds: number, maxSeconds: number): number {
    return maxSeconds > 0 ? Math.min(Math.max(elapsedSeconds / maxSeconds, 0), 1) : 0;
}

/**
 * Place le son à imiter sur l'axe de la prise (`maxSeconds`) : il commence avec elle, n'en occupe
 * que la part correspondant à sa durée et est coupé s'il dure plus longtemps.
 */
export function buildReferenceTimeline(
    buffer: AudioBuffer,
    onsetsMs: number[],
    maxSeconds: number,
    slotCount: number,
): ReferenceTimeline | null {
    if (!(maxSeconds > 0) || !(buffer.duration > 0)) return null;
    const peakCount = Math.max(1, Math.round((buffer.duration / maxSeconds) * slotCount));
    return {
        peaks: peaksFromBuffer(buffer, peakCount).slice(0, slotCount),
        slotCount,
        onsets: onsetsMs
            .filter((ms) => ms <= maxSeconds * 1000)
            .map((ms) => ms / 1000 / maxSeconds),
    };
}
