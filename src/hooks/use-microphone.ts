import { useSyncExternalStore } from "react";
import { sharedAudioContext } from "@/lib/audio-context";
import { errorReporter } from "@/lib/sentry";

export type MicrophoneStatus = "idle" | "prompting" | "granted" | "denied" | "error";

export type UseMicrophoneResult = {
    status: MicrophoneStatus;
    stream: MediaStream | null;
    errorMessage: string | null;
    /** La piste capte (`track.enabled`). */
    enabled: boolean;
    /** Déclenche la demande de permission micro. N'est jamais appelé automatiquement. */
    request: () => void;
    release: () => void;
    setEnabled: (enabled: boolean) => void;
};

const ERROR_MESSAGES = {
    insecureContext: "L'accès au micro nécessite une connexion sécurisée (HTTPS).",
    unsupported: "Ton navigateur ne permet pas l'accès au micro.",
    notAllowed: "Accès au micro refusé. Autorise-le dans les réglages du navigateur.",
    notFound: "Aucun micro détecté. Branche un micro puis réessaie.",
    unknown: "Impossible d'accéder au micro.",
    disconnected: "Le micro s'est déconnecté. Branche-le puis réessaie.",
};

const BROWSER_PROCESSING = ["echoCancellation", "noiseSuppression", "autoGainControl"] as const;

const rawAudioConstraints = (sampleRate: number | undefined): MediaTrackConstraints => ({
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: 1,
    sampleRate,
});

const reportIgnoredConstraints = (stream: MediaStream, contextSampleRate: number | undefined) => {
    for (const track of stream.getAudioTracks()) {
        const settings = track.getSettings();
        const active = BROWSER_PROCESSING.filter((name) => settings[name] === true);
        if (active.length > 0) {
            errorReporter.warn("Microphone browser processing still active", {
                processing: active.join(","),
            });
        }
        if (
            contextSampleRate !== undefined &&
            settings.sampleRate !== undefined &&
            settings.sampleRate !== contextSampleRate
        ) {
            errorReporter.warn("Microphone sample rate differs from AudioContext", {
                microphone: String(settings.sampleRate),
                context: String(contextSampleRate),
            });
        }
    }
};

const stopTracks = (stream: MediaStream | null) => {
    for (const track of stream?.getTracks() ?? []) track.stop();
};

type MicrophoneState = Pick<UseMicrophoneResult, "status" | "stream" | "errorMessage" | "enabled">;

const IDLE_STATE: MicrophoneState = {
    status: "idle",
    stream: null,
    errorMessage: null,
    enabled: false,
};

let state = IDLE_STATE;
let session = 0;
let removeEndedListeners: () => void = () => {};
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
    setState({ status, stream: null, errorMessage, enabled: false });

const release = () => {
    session += 1;
    removeEndedListeners();
    removeEndedListeners = () => {};
    stopTracks(state.stream);
    setState(IDLE_STATE);
};

const setEnabled = (enabled: boolean) => {
    if (!state.stream || state.enabled === enabled) return;
    for (const track of state.stream.getTracks()) track.enabled = enabled;
    setState({ ...state, enabled });
};

const hasLiveStream = () => state.stream?.getTracks().some((t) => t.readyState === "live") ?? false;

const request = () => {
    if (state.status === "prompting") return;
    if (state.status === "granted" && hasLiveStream()) return;
    release();

    if (!window.isSecureContext) return fail("error", ERROR_MESSAGES.insecureContext);
    if (!navigator.mediaDevices?.getUserMedia) return fail("error", ERROR_MESSAGES.unsupported);

    const current = session;
    const contextSampleRate =
        typeof AudioContext === "undefined" ? undefined : sharedAudioContext().sampleRate;
    setState({ status: "prompting", stream: null, errorMessage: null, enabled: false });

    navigator.mediaDevices
        .getUserMedia({ audio: rawAudioConstraints(contextSampleRate) })
        .then((stream) => {
            if (session !== current) {
                stopTracks(stream);
                return;
            }
            reportIgnoredConstraints(stream, contextSampleRate);
            const onEnded = () => {
                if (state.stream !== stream) return;
                release();
                fail("error", ERROR_MESSAGES.disconnected);
            };
            const tracks = stream.getTracks();
            for (const track of tracks) track.addEventListener("ended", onEnded);
            removeEndedListeners = () => {
                for (const track of tracks) track.removeEventListener("ended", onEnded);
            };
            setState({ status: "granted", stream, errorMessage: null, enabled: true });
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
    return { ...snapshot, request, release, setEnabled };
}
