import { useSyncExternalStore } from "react";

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

type MicrophoneState = Pick<UseMicrophoneResult, "status" | "stream" | "errorMessage">;

const IDLE_STATE: MicrophoneState = { status: "idle", stream: null, errorMessage: null };

let state = IDLE_STATE;
let session = 0;
const listeners = new Set<() => void>();

const setState = (next: MicrophoneState) => {
    state = next;
    for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const getSnapshot = () => state;

const fail = (status: "denied" | "error", errorMessage: string) =>
    setState({ status, stream: null, errorMessage });

const release = () => {
    session += 1;
    stopTracks(state.stream);
    setState(IDLE_STATE);
};

const hasLiveStream = () => state.stream?.getTracks().some((t) => t.readyState === "live") ?? false;

const request = () => {
    if (state.status === "prompting") return;
    if (state.status === "granted" && hasLiveStream()) return;
    release();

    if (!window.isSecureContext) return fail("error", ERROR_MESSAGES.insecureContext);
    if (!navigator.mediaDevices?.getUserMedia) return fail("error", ERROR_MESSAGES.unsupported);

    const current = session;
    setState({ status: "prompting", stream: null, errorMessage: null });

    navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
            if (session !== current) {
                stopTracks(stream);
                return;
            }
            for (const track of stream.getTracks()) {
                track.addEventListener("ended", () => {
                    if (state.stream === stream) release();
                });
            }
            setState({ status: "granted", stream, errorMessage: null });
        })
        .catch((error: unknown) => {
            if (session !== current) return;
            const name = error instanceof DOMException ? error.name : undefined;
            if (name === "NotAllowedError") fail("denied", ERROR_MESSAGES.notAllowed);
            else if (name === "NotFoundError") fail("error", ERROR_MESSAGES.notFound);
            else fail("error", ERROR_MESSAGES.unknown);
        });
};

export function useMicrophone(): UseMicrophoneResult {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot);
    return { ...snapshot, request, release };
}
