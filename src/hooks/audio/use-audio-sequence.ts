import { useEffect, useRef, useState } from "react";
import { useAudioPlayer } from "./use-audio-player";

/** Joue `initialUrls` l'une après l'autre dès le montage ; `playOnly` remplace la file par un seul son. */
export function useAudioSequence(initialUrls: string[]) {
    const [queue, setQueue] = useState(initialUrls);
    const [position, setPosition] = useState(0);
    const src = queue[position] ?? null;
    const player = useAudioPlayer(src);
    const startedRef = useRef(false);

    useEffect(() => {
        startedRef.current = false;
        if (src) player.play();
    }, [src, player.play]);

    useEffect(() => {
        if (player.status === "playing") {
            startedRef.current = true;
            return;
        }
        if (player.status === "error" || (player.status === "idle" && startedRef.current)) {
            startedRef.current = false;
            setPosition((current) => current + 1);
        }
    }, [player.status]);

    const playOnly = (url: string) => {
        if (url !== src) {
            setQueue([url]);
            setPosition(0);
            return;
        }
        if (!player.isPlaying) player.play();
    };

    return { playingUrl: player.isPlaying ? src : null, playOnly };
}
