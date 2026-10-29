import { useEffect, useState } from "react";
import { type UseMicrophoneResult, useMicrophone } from "@/hooks/use-microphone";

export type UseMicLevelResult = UseMicrophoneResult & {
    levels: number[];
};

export function useMicLevel(barCount: number): UseMicLevelResult {
    const microphone = useMicrophone();
    const { stream } = microphone;
    const [levels, setLevels] = useState<number[]>(() => Array(barCount).fill(0));

    useEffect(() => {
        if (!stream) return;

        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        audioContext.createMediaStreamSource(stream).connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const bucketSize = Math.max(1, Math.floor(data.length / barCount));
        let frameId: number;

        const tick = () => {
            analyser.getByteFrequencyData(data);
            setLevels(
                Array.from({ length: barCount }, (_, index) => {
                    const bucket = data.slice(index * bucketSize, (index + 1) * bucketSize);
                    const average = bucket.reduce((sum, value) => sum + value, 0) / bucket.length;
                    return average / 255;
                }),
            );
            frameId = requestAnimationFrame(tick);
        };
        tick();

        return () => {
            cancelAnimationFrame(frameId);
            audioContext.close();
            setLevels(Array(barCount).fill(0));
        };
    }, [stream, barCount]);

    return { ...microphone, levels };
}
