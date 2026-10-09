import { useCallback, useEffect, useRef, useState } from "react";

export type MicLevelStatus = "idle" | "requesting" | "granted" | "denied" | "unsupported";

export type UseMicLevelResult = {
    status: MicLevelStatus;
    levels: number[];
    /** Déclenche la demande de permission micro. N'est jamais appelé automatiquement. */
    start: () => void;
    stop: () => void;
};

export function useMicLevel(barCount: number): UseMicLevelResult {
    const [status, setStatus] = useState<MicLevelStatus>("idle");
    const [levels, setLevels] = useState<number[]>(() => Array(barCount).fill(0));
    const sessionRef = useRef(0);
    const releaseRef = useRef<() => void>(() => {});

    const stop = useCallback(() => {
        sessionRef.current += 1;
        releaseRef.current();
        releaseRef.current = () => {};
        setStatus("idle");
        setLevels(Array(barCount).fill(0));
    }, [barCount]);

    const start = useCallback(() => {
        if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
            setStatus("unsupported");
            return;
        }

        const session = ++sessionRef.current;
        setStatus("requesting");

        navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then((mediaStream) => {
                // La session a changé (stop()/start() relancé, ou composant démonté) pendant la demande.
                if (sessionRef.current !== session) {
                    for (const track of mediaStream.getTracks()) track.stop();
                    return;
                }

                const audioContext = new AudioContext();
                const analyser = audioContext.createAnalyser();
                analyser.fftSize = 64;
                audioContext.createMediaStreamSource(mediaStream).connect(analyser);

                const data = new Uint8Array(analyser.frequencyBinCount);
                const bucketSize = Math.max(1, Math.floor(data.length / barCount));
                let frameId: number;

                const tick = () => {
                    analyser.getByteFrequencyData(data);
                    setLevels(
                        Array.from({ length: barCount }, (_, index) => {
                            const bucket = data.slice(index * bucketSize, (index + 1) * bucketSize);
                            const average =
                                bucket.reduce((sum, value) => sum + value, 0) / bucket.length;
                            return average / 255;
                        }),
                    );
                    frameId = requestAnimationFrame(tick);
                };
                tick();

                releaseRef.current = () => {
                    cancelAnimationFrame(frameId);
                    for (const track of mediaStream.getTracks()) track.stop();
                    audioContext.close();
                };
                setStatus("granted");
            })
            .catch(() => {
                if (sessionRef.current === session) setStatus("denied");
            });
    }, [barCount]);

    useEffect(() => {
        return () => {
            sessionRef.current += 1;
            releaseRef.current();
        };
    }, []);

    return { status, levels, start, stop };
}
