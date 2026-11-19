import { RoomError } from "@/lib/api/rooms";

export type BannerError = {
    title: string;
    description: string;
};

const UNEXPECTED_ERROR_MESSAGE = "Une erreur inattendue est survenue.";

const NETWORK_BANNER: BannerError = {
    title: "Connexion impossible",
    description: "Le serveur ne répond pas. Vérifie ta connexion et réessaie.",
};

export const toBannerError = (error: unknown): BannerError => {
    if (error instanceof RoomError && error.code === "NETWORK_ERROR") return NETWORK_BANNER;
    return {
        title: "Erreur",
        description: error instanceof RoomError ? error.message : UNEXPECTED_ERROR_MESSAGE,
    };
};
