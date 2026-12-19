import { useCallback, useEffect, useRef, useState } from "react";

type AudioStatus = "idle" | "playing" | "paused" | "error";

export type AudioPlayer = {
    status: AudioStatus;
    currentTime: number;
    duration: number;
    isPlaying: boolean;
    play: () => void;
    pause: () => void;
    toggle: () => void;
    stop: () => void;
};

export function useAudioPlayer(
    src: string | null,
    preload: "metadata" | "none" = "metadata",
): AudioPlayer {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [status, setStatus] = useState<AudioStatus>("idle");
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        setStatus("idle");
        setCurrentTime(0);
        setDuration(0);

        if (!src) {
            audioRef.current = null;
            return;
        }

        const audio = new Audio(src);
        audio.preload = preload;
        audioRef.current = audio;

        let frame = 0;
        const tick = () => {
            setCurrentTime(audio.currentTime);
            frame = requestAnimationFrame(tick);
        };

        const onMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
        const onPlay = () => {
            setStatus("playing");
            frame = requestAnimationFrame(tick);
        };
        const onPause = () => {
            cancelAnimationFrame(frame);
            if (!audio.ended) {
                setStatus("paused");
                setCurrentTime(audio.currentTime);
            }
        };
        const onEnded = () => {
            cancelAnimationFrame(frame);
            audio.currentTime = 0;
            setCurrentTime(0);
            setStatus("idle");
        };
        const onError = () => {
            cancelAnimationFrame(frame);
            setStatus("error");
        };

        audio.addEventListener("loadedmetadata", onMetadata);
        audio.addEventListener("durationchange", onMetadata);
        audio.addEventListener("play", onPlay);
        audio.addEventListener("pause", onPause);
        audio.addEventListener("ended", onEnded);
        audio.addEventListener("error", onError);

        return () => {
            cancelAnimationFrame(frame);
            audio.pause();
            audio.removeEventListener("loadedmetadata", onMetadata);
            audio.removeEventListener("durationchange", onMetadata);
            audio.removeEventListener("play", onPlay);
            audio.removeEventListener("pause", onPause);
            audio.removeEventListener("ended", onEnded);
            audio.removeEventListener("error", onError);
            audio.removeAttribute("src");
            audio.load();
            audioRef.current = null;
        };
    }, [src, preload]);

    const play = useCallback(() => {
        audioRef.current?.play().catch(() => {});
    }, []);

    const pause = useCallback(() => {
        audioRef.current?.pause();
    }, []);

    const toggle = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.paused) play();
        else audio.pause();
    }, [play]);

    const stop = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
        setCurrentTime(0);
        setStatus("idle");
    }, []);

    return {
        status,
        currentTime,
        duration,
        isPlaying: status === "playing",
        play,
        pause,
        toggle,
        stop,
    };
}
