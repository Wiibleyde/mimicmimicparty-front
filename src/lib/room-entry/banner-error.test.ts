import { describe, expect, it } from "vitest";
import { RoomError } from "@/lib/api/rooms";
import { toBannerError } from "./banner-error";

describe("toBannerError", () => {
    it("explains that the server is unreachable on a network error", () => {
        expect(toBannerError(new RoomError("NETWORK_ERROR", "Impossible de joindre"))).toEqual({
            title: "Connexion impossible",
            description: "Le serveur ne répond pas. Vérifie ta connexion et réessaie.",
        });
    });

    it("shows the message of any other API error", () => {
        expect(toBannerError(new RoomError("INVALID_REQUEST", "Pseudo invalide"))).toEqual({
            title: "Erreur",
            description: "Pseudo invalide",
        });
    });

    it("falls back to a generic message for unknown errors", () => {
        expect(toBannerError(new Error("boom"))).toEqual({
            title: "Erreur",
            description: "Une erreur inattendue est survenue.",
        });
    });
});
