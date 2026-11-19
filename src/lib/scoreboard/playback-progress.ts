import type { AudioPlayer } from "@/hooks/audio/use-audio-player";

type PlaybackState = Pick<AudioPlayer, "status" | "currentTime" | "duration">;

export const hasPlaybackStarted = ({ status }: PlaybackState) =>
    status === "playing" || status === "paused";

/** Nombre de barres déjà lues ; toutes les barres tant que la lecture n'a pas commencé. */
export function playedBarCount(player: PlaybackState, totalBars: number) {
    if (!hasPlaybackStarted(player) || player.duration <= 0) return totalBars;
    return Math.round((player.currentTime / player.duration) * totalBars);
}
