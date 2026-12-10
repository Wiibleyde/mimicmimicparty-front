import { AuthError } from "@/lib/api/auth";
import type { FieldErrors, RegisterField } from "./auth-validation";

const UNEXPECTED_MESSAGE = "Une erreur inattendue est survenue.";

export type AuthFailure = {
    banner: string;
    fields: FieldErrors<RegisterField>;
};

export const mapAuthError = (error: unknown): AuthFailure => {
    if (!(error instanceof AuthError)) return { banner: UNEXPECTED_MESSAGE, fields: {} };
    if (error.code === "EMAIL_TAKEN") return { banner: "", fields: { email: error.message } };
    if (error.code === "INVALID_CREDENTIALS") {
        return {
            banner: error.message,
            fields: { email: "", password: "Vérifie ton mot de passe" },
        };
    }
    if (error.code === "PSEUDO_TAKEN") return { banner: "", fields: { pseudo: error.message } };
    return { banner: error.message, fields: {} };
};
