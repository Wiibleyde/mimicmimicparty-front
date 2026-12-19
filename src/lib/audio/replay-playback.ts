import type { ReplayState } from "@/lib/ws/protocol";
import type { PlaybackAudioContext } from "./buffer-playback";

type ReplayTiming = { startAt: number; positionMs: number };

export const replayPositionMs = (
    { startAt, positionMs }: Pick<ReplayState, "startAt" | "positionMs">,
    serverNow: number,
) => (startAt === null ? positionMs : positionMs + Math.max(0, serverNow - startAt));

/**
 * Enchaîne `buffers` pour que `positionMs` soit audible à `startAt` (heure serveur). En retard,
 * la lecture reprend là où en sont les autres joueurs. Renvoie l'arrêt de la lecture.
 */
export function playSequenceAtServerTime(
    audioContext: PlaybackAudioContext,
    buffers: AudioBuffer[],
    { startAt, positionMs }: ReplayTiming,
    serverNow: number,
): () => void {
    audioContext.resume().catch(() => undefined);
    const latencySec = audioContext.outputLatency || audioContext.baseLatency || 0;
    const elapsedSec = (positionMs + serverNow - startAt) / 1000;
    const fromSec = Math.max(positionMs / 1000, elapsedSec);
    const sources: AudioBufferSourceNode[] = [];
    let beginSec = 0;
    for (const buffer of buffers) {
        const endSec = beginSec + buffer.duration;
        if (endSec > fromSec) {
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);
            const when =
                audioContext.currentTime + Math.max(beginSec, fromSec) - elapsedSec - latencySec;
            source.start(Math.max(audioContext.currentTime, when), Math.max(0, fromSec - beginSec));
            sources.push(source);
        }
        beginSec = endSec;
    }
    return () => {
        for (const source of sources) source.stop();
    };
}
