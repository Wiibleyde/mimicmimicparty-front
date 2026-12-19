import type { ErrorCode } from "@/lib/ws/protocol";

export const CONNECTION_CLOSED_MESSAGE =
    "La connexion au serveur est coupée. Réessaie une fois reconnecté.";

const CHOSEN_PACKS_MARKER = "packs choisis";
const NOT_ENOUGH_SOUNDS_ADVICE = {
    packs: "Réduis le nombre de manches ou ajoute des packs.",
    catalogue: "Réduis le nombre de manches.",
};
const FIXED_ROUNDS_ADVICE = {
    packs: "Ajoute des packs ou change de mode de jeu.",
    catalogue: "Change de mode de jeu.",
};

const START_ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
    NOT_HOST: "Seul l'hôte peut lancer la partie.",
    GAME_ALREADY_STARTED: "La partie est déjà lancée.",
    PLAYERS_NOT_READY: "Tous les joueurs ne sont pas encore prêts.",
    PACK_UNAVAILABLE: "Un des packs choisis n'est plus disponible. Choisis-en d'autres.",
    PACK_LOCKED: "Un des packs choisis vient de la boutique : obtiens-le d'abord avec ton compte.",
    INTERNAL_ERROR: "Le serveur n'a pas pu lancer la partie. Réessaie dans un instant.",
};

const REPLAY_ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
    NOT_HOST: "Seul l'hôte peut relancer une partie.",
    INVALID_PHASE: "La partie n'est plus terminée.",
    INTERNAL_ERROR: "Le serveur n'a pas pu relancer la partie. Réessaie dans un instant.",
};

const SUBMISSION_ERROR_CODES: ErrorCode[] = [
    "ROUND_NOT_FOUND",
    "INVALID_PHASE",
    "PLAYER_SKIPPED",
    "NOT_YOUR_TURN",
];

export function startErrorMessage(
    code: ErrorCode,
    message: string,
    fixedRounds: boolean,
): string | undefined {
    if (code === "NOT_ENOUGH_PLAYERS") return message;
    if (code === "NOT_ENOUGH_SOUNDS") {
        const advice = fixedRounds ? FIXED_ROUNDS_ADVICE : NOT_ENOUGH_SOUNDS_ADVICE;
        return `${message.replace(/\.$/, "")}. ${advice[message.includes(CHOSEN_PACKS_MARKER) ? "packs" : "catalogue"]}`;
    }
    return START_ERROR_MESSAGES[code];
}

export const replayErrorMessage = (code: ErrorCode): string | undefined =>
    REPLAY_ERROR_MESSAGES[code];

export const isSubmissionRefusal = (code: ErrorCode) => SUBMISSION_ERROR_CODES.includes(code);
