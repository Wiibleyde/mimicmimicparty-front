import { RoomError } from "@/lib/api/rooms";
import { type BannerError, toBannerError } from "./banner-error";

export type JoinScreenError = "ROOM_FULL" | "GAME_STARTED";

export type JoinErrorOutcome =
    | { kind: "banner"; banner: BannerError; codeInvalid: boolean }
    | { kind: "pseudo"; message: string }
    | { kind: "color"; message: string }
    | { kind: "screen"; screen: JoinScreenError };

const INVITATION_NOT_FOUND_BANNER: BannerError = {
    title: "Lien invalide",
    description: "Ce lien n'est plus valide. Demande un nouveau lien à l'hôte.",
};

const CODE_NOT_FOUND_BANNER: BannerError = {
    title: "Code introuvable",
    description:
        "Aucune salle avec ce code. Vérifie les chiffres, ou demande un nouveau lien à l'hôte.",
};

export const LOCKED_PSEUDO_TAKEN_BANNER: BannerError = {
    title: "Pseudo déjà utilisé",
    description:
        "Un joueur de la salle porte déjà le pseudo de ton compte. Si c'est toi en invité, quitte la salle d'abord.",
};

const ALREADY_IN_ROOM_BANNER: BannerError = {
    title: "Déjà dans la salle",
    description: "Ton compte est déjà dans cette salle.",
};

export const mapJoinError = (
    error: unknown,
    isInvitation: boolean,
    pseudoLocked = false,
): JoinErrorOutcome => {
    if (error instanceof RoomError) {
        switch (error.code) {
            case "ROOM_NOT_FOUND":
                return {
                    kind: "banner",
                    banner: isInvitation ? INVITATION_NOT_FOUND_BANNER : CODE_NOT_FOUND_BANNER,
                    codeInvalid: true,
                };
            case "NICKNAME_TAKEN":
                return pseudoLocked
                    ? { kind: "banner", banner: LOCKED_PSEUDO_TAKEN_BANNER, codeInvalid: false }
                    : { kind: "pseudo", message: error.message };
            case "NICKNAME_RESERVED":
                return { kind: "pseudo", message: error.message };
            case "ALREADY_IN_ROOM":
                return { kind: "banner", banner: ALREADY_IN_ROOM_BANNER, codeInvalid: false };
            case "COLOR_TAKEN":
                return { kind: "color", message: error.message };
            case "ROOM_FULL":
            case "GAME_STARTED":
                return { kind: "screen", screen: error.code };
        }
    }
    return { kind: "banner", banner: toBannerError(error), codeInvalid: false };
};
