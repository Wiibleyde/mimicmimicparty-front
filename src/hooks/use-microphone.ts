import { useCallback, useEffect, useRef, useState } from "react";

export type MicrophoneStatus = "idle" | "prompting" | "granted" | "denied" | "error";

export type UseMicrophoneResult = {
    status: MicrophoneStatus;
    stream: MediaStream | null;
    errorMessage: string | null;
    /** Déclenche la demande de permission micro. N'est jamais appelé automatiquement. */
    request: () => void;
    release: () => void;
};

const ERROR_MESSAGES = {
    insecureContext: "L'accès au micro nécessite une connexion sécurisée (HTTPS).",
    unsupported: "Ton navigateur ne permet pas l'accès au micro.",
    notAllowed: "Accès au micro refusé. Autorise-le dans les réglages du navigateur.",
    notFound: "Aucun micro détecté. Branche un micro puis réessaie.",
    unknown: "Impossible d'accéder au micro.",
};

const stopTracks = (stream: MediaStream | null) => {
    for (const track of stream?.getTracks() ?? []) track.stop();
};

export function useMicrophone(): UseMicrophoneResult {
    const [status, setStatus] = useState<MicrophoneStatus>("idle");
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const sessionRef = useRef(0);
    const streamRef = useRef<MediaStream | null>(null);

    const fail = useCallback((nextStatus: "denied" | "error", message: string) => {
        setStatus(nextStatus);
        setErrorMessage(message);
    }, []);

    const release = useCallback(() => {
        sessionRef.current += 1;
        stopTracks(streamRef.current);
        streamRef.current = null;
        setStream(null);
        setStatus("idle");
        setErrorMessage(null);
    }, []);

    const request = useCallback(() => {
        release();

        if (!window.isSecureContext) {
            fail("error", ERROR_MESSAGES.insecureContext);
            return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            fail("error", ERROR_MESSAGES.unsupported);
            return;
        }

        const session = sessionRef.current;
        setStatus("prompting");

        navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then((mediaStream) => {
                // La session a changé (release()/request() relancé, ou composant démonté) pendant la demande.
                if (sessionRef.current !== session) {
                    stopTracks(mediaStream);
                    return;
                }
                streamRef.current = mediaStream;
                setStream(mediaStream);
                setStatus("granted");
            })
            .catch((error: unknown) => {
                if (sessionRef.current !== session) return;
                const name = error instanceof DOMException ? error.name : undefined;
                if (name === "NotAllowedError") fail("denied", ERROR_MESSAGES.notAllowed);
                else if (name === "NotFoundError") fail("error", ERROR_MESSAGES.notFound);
                else fail("error", ERROR_MESSAGES.unknown);
            });
    }, [fail, release]);

    useEffect(() => {
        return () => {
            sessionRef.current += 1;
            stopTracks(streamRef.current);
        };
    }, []);

    return { status, stream, errorMessage, request, release };
}
