import { useCallback, useEffect, useState } from "react";
import type { MicCapture } from "@/lib/mic/mic-capture";
import { errorReporter } from "@/lib/sentry";
import { extractImitationFeatures } from "@/lib/take/imitation-features";
import type { SoundFeatures } from "@/lib/ws/protocol";

const ANALYSIS_DELAY_MS = 150;

export type AnalyzedImitation = { features: SoundFeatures; yinThreshold: number };

/** Garde la capture PCM de la prise et l'analyse avec le seuil de clarté courant. */
export function useImitationAnalysis(yinThreshold: number) {
    const [pcm, setPcm] = useState<MicCapture | null>(null);
    const [imitation, setImitation] = useState<AnalyzedImitation | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);

    useEffect(() => {
        if (!pcm) return;
        let cancelled = false;
        // Un curseur déclenche un changement par cran : seule la dernière valeur est analysée.
        const timeoutId = setTimeout(() => {
            setAnalysisError(null);
            extractImitationFeatures(pcm, { yinThreshold })
                .then((features) => {
                    if (cancelled) return;
                    setImitation(features && { features, yinThreshold });
                    if (!features) setAnalysisError("Aucun son capté pendant la prise.");
                })
                .catch((error: unknown) => {
                    if (cancelled) return;
                    errorReporter.capture(error);
                    setAnalysisError("L'analyse de la prise a échoué.");
                });
        }, ANALYSIS_DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [pcm, yinThreshold]);

    const reset = useCallback(() => {
        setPcm(null);
        setImitation(null);
        setAnalysisError(null);
    }, []);

    return { imitation, analysisError, setCapture: setPcm, reset };
}
