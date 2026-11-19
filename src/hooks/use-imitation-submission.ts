import { useEffect, useRef } from "react";
import { extractImitationFeatures } from "@/lib/imitation-features";
import type { MicCapture } from "@/lib/mic-capture";
import { errorReporter } from "@/lib/sentry";
import type { SoundFeatures } from "@/lib/ws/protocol";

/** Analyse la capture d'une prise terminée et passe ses features à `onFeatures`, une seule fois. */
export function useImitationSubmission(
    capture: MicCapture | null,
    onFeatures: (features: SoundFeatures) => void,
) {
    const onFeaturesRef = useRef(onFeatures);
    onFeaturesRef.current = onFeatures;

    useEffect(() => {
        if (!capture) return;
        let cancelled = false;
        extractImitationFeatures(capture)
            .then((features) => {
                if (!cancelled && features) onFeaturesRef.current(features);
            })
            .catch((error: unknown) => errorReporter.capture(error));
        return () => {
            cancelled = true;
        };
    }, [capture]);
}
