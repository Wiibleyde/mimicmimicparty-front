import { describe, expect, it } from "vitest";
import { AuthError } from "@/lib/api/auth";
import { mapAuthError } from "./auth-errors";

describe("mapAuthError", () => {
    it("attaches a taken e-mail to the e-mail field", () => {
        expect(mapAuthError(new AuthError("EMAIL_TAKEN", "Déjà pris"))).toEqual({
            banner: "",
            fields: { email: "Déjà pris" },
        });
    });

    it("attaches a taken pseudo to the pseudo field", () => {
        expect(mapAuthError(new AuthError("PSEUDO_TAKEN", "Pseudo pris")).fields).toEqual({
            pseudo: "Pseudo pris",
        });
    });

    it("flags both fields on invalid credentials", () => {
        expect(
            mapAuthError(new AuthError("INVALID_CREDENTIALS", "Identifiants incorrects")),
        ).toEqual({
            banner: "Identifiants incorrects",
            fields: { email: "", password: "Vérifie ton mot de passe" },
        });
    });

    it("shows other API errors in the banner", () => {
        expect(mapAuthError(new AuthError("ACCOUNT_BANNED", "Compte banni"))).toEqual({
            banner: "Compte banni",
            fields: {},
        });
    });

    it("formats the ban end date instead of showing the raw ISO string", () => {
        const error = new AuthError(
            "ACCOUNT_BANNED",
            "Compte banni jusqu'au 2026-12-24T10:00:00.000Z",
        );

        expect(mapAuthError(error).banner).toBe("Compte banni jusqu'au 24 décembre 2026");
    });

    it("leaves a permanent ban message untouched", () => {
        const error = new AuthError("ACCOUNT_BANNED", "Compte banni définitivement");

        expect(mapAuthError(error).banner).toBe("Compte banni définitivement");
    });

    it("falls back to a generic message for unknown errors", () => {
        expect(mapAuthError(new Error("boom")).banner).toBe("Une erreur inattendue est survenue.");
    });
});
