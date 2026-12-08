/** Retourne `count` pics normalisés entre 0 et 1 à partir d'un buffer déjà décodé. */
export function peaksFromBuffer(buffer: AudioBuffer, count: number): number[] {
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
    return raw.map((value) => value / highest);
}
