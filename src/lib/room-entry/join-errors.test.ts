import { describe, expect, it } from "vitest";
import { RoomError } from "@/lib/api/rooms";
import { LOCKED_PSEUDO_TAKEN_BANNER, mapJoinError } from "./join-errors";

describe("mapJoinError", () => {
    it("flags the code and says the link is invalid for an unknown invitation", () => {
        expect(mapJoinError(new RoomError("ROOM_NOT_FOUND", "nope"), true)).toEqual({
            kind: "banner",
            banner: {
                title: "Lien invalide",
                description: "Ce lien n'est plus valide. Demande un nouveau lien à l'hôte.",
            },
            codeInvalid: true,
        });
    });

    it("flags the code and says it is unknown for a typed room code", () => {
        expect(mapJoinError(new RoomError("ROOM_NOT_FOUND", "nope"), false)).toEqual({
            kind: "banner",
            banner: {
                title: "Code introuvable",
                description:
                    "Aucune salle avec ce code. Vérifie les chiffres, ou demande un nouveau lien à l'hôte.",
            },
            codeInvalid: true,
        });
    });

    it("reports a taken nickname on the pseudo field", () => {
        expect(mapJoinError(new RoomError("NICKNAME_TAKEN", "Pseudo pris"), false)).toEqual({
            kind: "pseudo",
            message: "Pseudo pris",
        });
    });

    it("shows a banner instead of a field error when the locked account pseudo is taken", () => {
        expect(mapJoinError(new RoomError("NICKNAME_TAKEN", "Pseudo pris"), false, true)).toEqual({
            kind: "banner",
            banner: LOCKED_PSEUDO_TAKEN_BANNER,
            codeInvalid: false,
        });
    });

    it("reports a pseudo reserved by an account on the pseudo field", () => {
        expect(mapJoinError(new RoomError("NICKNAME_RESERVED", "Pseudo réservé"), false)).toEqual({
            kind: "pseudo",
            message: "Pseudo réservé",
        });
    });

    it("tells an account already in the room with a dedicated banner", () => {
        expect(mapJoinError(new RoomError("ALREADY_IN_ROOM", "Déjà là"), true)).toEqual({
            kind: "banner",
            banner: {
                title: "Déjà dans la salle",
                description: "Ton compte est déjà dans cette salle.",
            },
            codeInvalid: false,
        });
    });

    it("reports a taken color on the color field", () => {
        expect(mapJoinError(new RoomError("COLOR_TAKEN", "Couleur prise"), true)).toEqual({
            kind: "color",
            message: "Couleur prise",
        });
    });

    it("switches to a dedicated screen when the room is full or already started", () => {
        expect(mapJoinError(new RoomError("ROOM_FULL", "full"), false)).toEqual({
            kind: "screen",
            screen: "ROOM_FULL",
        });
        expect(mapJoinError(new RoomError("GAME_STARTED", "started"), true)).toEqual({
            kind: "screen",
            screen: "GAME_STARTED",
        });
    });

    it("shows a connection banner on a network error", () => {
        expect(mapJoinError(new RoomError("NETWORK_ERROR", "x"), false)).toEqual({
            kind: "banner",
            banner: {
                title: "Connexion impossible",
                description: "Le serveur ne répond pas. Vérifie ta connexion et réessaie.",
            },
            codeInvalid: false,
        });
    });

    it("shows the API message for other room errors", () => {
        expect(mapJoinError(new RoomError("INVALID_REQUEST", "Requête invalide"), false)).toEqual({
            kind: "banner",
            banner: { title: "Erreur", description: "Requête invalide" },
            codeInvalid: false,
        });
    });

    it("shows a generic banner for unexpected errors", () => {
        expect(mapJoinError(new TypeError("boom"), false)).toEqual({
            kind: "banner",
            banner: { title: "Erreur", description: "Une erreur inattendue est survenue." },
            codeInvalid: false,
        });
    });
});
