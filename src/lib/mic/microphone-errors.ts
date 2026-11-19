export const MICROPHONE_ERROR_MESSAGES = {
    insecureContext: "L'accès au micro nécessite une connexion sécurisée (HTTPS).",
    unsupported: "Ton navigateur ne permet pas l'accès au micro.",
    notAllowed: "Accès au micro refusé. Autorise-le dans les réglages du navigateur.",
    notFound: "Aucun micro détecté. Branche un micro puis réessaie.",
    unknown: "Impossible d'accéder au micro.",
    disconnected: "Le micro s'est déconnecté. Branche-le puis réessaie.",
};

export type MicrophoneFailure = { status: "denied" | "error"; message: string };

export const failureFromGetUserMediaError = (error: unknown): MicrophoneFailure => {
    const name = error instanceof DOMException ? error.name : undefined;
    if (name === "NotAllowedError") {
        return { status: "denied", message: MICROPHONE_ERROR_MESSAGES.notAllowed };
    }
    if (name === "NotFoundError") {
        return { status: "error", message: MICROPHONE_ERROR_MESSAGES.notFound };
    }
    return { status: "error", message: MICROPHONE_ERROR_MESSAGES.unknown };
};
