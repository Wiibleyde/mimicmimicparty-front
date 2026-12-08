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

export const mapJoinError = (error: unknown, isInvitation: boolean): JoinErrorOutcome => {
    if (error instanceof RoomError) {
        switch (error.code) {
            case "ROOM_NOT_FOUND":
                return {
                    kind: "banner",
                    banner: isInvitation ? INVITATION_NOT_FOUND_BANNER : CODE_NOT_FOUND_BANNER,
                    codeInvalid: true,
                };
            case "NICKNAME_TAKEN":
                return { kind: "pseudo", message: error.message };
            case "COLOR_TAKEN":
                return { kind: "color", message: error.message };
            case "ROOM_FULL":
            case "GAME_STARTED":
                return { kind: "screen", screen: error.code };
        }
    }
    return { kind: "banner", banner: toBannerError(error), codeInvalid: false };
};
