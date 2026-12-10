export type PlaybackAudioContext = Pick<
    AudioContext,
    | "currentTime"
    | "baseLatency"
    | "outputLatency"
    | "destination"
    | "createBufferSource"
    | "createBuffer"
    | "resume"
>;

/**
 * Programme `buffer` pour qu'il soit audible à `startAt` (heure serveur, en ms), sans jamais
 * viser le passé.
 */
export function playBufferAtServerTime(
    audioContext: PlaybackAudioContext,
    buffer: AudioBuffer,
    startAt: number,
    serverNow: number,
): AudioBufferSourceNode {
    audioContext.resume().catch(() => undefined);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    // Compense le délai entre la commande start() et le son réellement audible.
    const latencySec = audioContext.outputLatency || audioContext.baseLatency || 0;
    const delaySec = (startAt - serverNow) / 1000;
    const target = audioContext.currentTime + delaySec - latencySec;
    source.start(Math.max(audioContext.currentTime, target));
    return source;
}
