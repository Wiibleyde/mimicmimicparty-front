import { useCallback, useEffect, useState } from "react";
import { sharedAudioContext } from "@/lib/audio/audio-context";
import { type UseMicrophoneResult, useMicrophone } from "./use-microphone";

export type UseMicLevelResult = UseMicrophoneResult & {
    levels: number[];
};

// Amplifie le RMS (souvent faible pour une voix captée par un micro d'ordinateur portable) pour
// que la waveform réagisse visiblement sans attendre un son très fort.
const MIC_LEVEL_GAIN = 6;

const ANALYSER_FFT_SIZE = 1024;
// Valeur d'un échantillon silencieux dans `getByteTimeDomainData` (octets non signés).
const BYTE_SILENCE = 128;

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
        analyser.fftSize = ANALYSER_FFT_SIZE;
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        // Amplitude (RMS) du signal temporel plutôt que la magnitude fréquentielle : un micro
        // d'ordinateur portable capte souvent la voix à un niveau trop faible pour dépasser le
        // plancher de bruit d'un seul bin de fréquence, le rendant invisible dans la waveform.
        const data = new Uint8Array(analyser.fftSize);
        const segmentSize = Math.max(1, Math.floor(data.length / barCount));
        let frameId: number;

        const tick = () => {
            analyser.getByteTimeDomainData(data);
            setLevels(
                Array.from({ length: barCount }, (_, index) => {
                    const start = index * segmentSize;
                    const end = Math.min(data.length, start + segmentSize);
                    let sumSquares = 0;
                    for (let i = start; i < end; i++) {
                        const normalized = (data[i] - BYTE_SILENCE) / BYTE_SILENCE;
                        sumSquares += normalized * normalized;
                    }
                    const rms = end > start ? Math.sqrt(sumSquares / (end - start)) : 0;
                    return Math.min(1, rms * MIC_LEVEL_GAIN);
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
