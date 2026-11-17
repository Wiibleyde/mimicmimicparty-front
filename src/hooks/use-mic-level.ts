import { useCallback, useEffect, useState } from "react";
import { type UseMicrophoneResult, useMicrophone } from "@/hooks/use-microphone";
import { sharedAudioContext } from "@/lib/audio-context";

export type UseMicLevelResult = UseMicrophoneResult & {
    levels: number[];
};

export function useMicLevel(barCount: number): UseMicLevelResult {
    const microphone = useMicrophone();
    const { stream, enabled, request: requestMicrophone } = microphone;
    const [levels, setLevels] = useState<number[]>(() => Array(barCount).fill(0));

    useEffect(() => {
        // Pas d'analyse quand la piste ne capte pas : évite un rendu par frame pour des niveaux à 0.
        if (!stream || !enabled) return;

        const audioContext = sharedAudioContext();
        audioContext.resume().catch(() => undefined);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const bucketSize = Math.max(1, Math.floor(data.length / barCount));
        let frameId: number;

        const tick = () => {
            analyser.getByteFrequencyData(data);
            setLevels(
                Array.from({ length: barCount }, (_, index) => {
                    const bucket = data.slice(index * bucketSize, (index + 1) * bucketSize);
                    const average =
                        bucket.length > 0
                            ? bucket.reduce((sum, value) => sum + value, 0) / bucket.length
                            : 0;
                    return average / 255;
                }),
            );
            frameId = requestAnimationFrame(tick);
        };
        tick();

        return () => {
            cancelAnimationFrame(frameId);
            source.disconnect();
            analyser.disconnect();
            setLevels(Array(barCount).fill(0));
        };
    }, [stream, enabled, barCount]);

    const request = useCallback(() => {
        sharedAudioContext()
            .resume()
            .catch(() => undefined);
        requestMicrophone();
    }, [requestMicrophone]);

    return { ...microphone, request, levels };
}
