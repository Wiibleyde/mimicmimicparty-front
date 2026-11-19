import { useEffect, useRef } from "react";
import type { TakeCapture } from "@/hooks/use-take-capture";
import { extractImitationFeatures } from "@/lib/imitation-features";
import { errorReporter } from "@/lib/sentry";
import type { TakeAudio } from "@/lib/take-recorder";
import type { SoundFeatures } from "@/lib/ws/protocol";

export type ImitationHandlers = {
    /** Appelé avant l'analyse : l'envoi du fichier peut commencer pendant qu'elle tourne. */
    onAudio: (audio: TakeAudio) => void;
    onFeatures: (features: SoundFeatures) => void;
};

/** Passe l'audio d'une prise terminée puis les features de son analyse, une seule fois. */
export function useImitationSubmission(capture: TakeCapture | null, handlers: ImitationHandlers) {
    const handlersRef = useRef(handlers);
    handlersRef.current = handlers;

    useEffect(() => {
        if (!capture) return;
        if (capture.audio) handlersRef.current.onAudio(capture.audio);
        if (!capture.pcm) return;
        let cancelled = false;
        extractImitationFeatures(capture.pcm)
            .then((features) => {
                if (!cancelled && features) handlersRef.current.onFeatures(features);
            })
            .catch((error: unknown) => errorReporter.capture(error));
        return () => {
            cancelled = true;
        };
    }, [capture]);
}
