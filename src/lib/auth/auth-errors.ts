import { AuthError } from "@/lib/api/auth";
import type { FieldErrors, RegisterField } from "./auth-validation";

const ISO_DATE_PATTERN = /\d{4}-\d{2}-\d{2}T[\d:.]+Z/;

const formatIsoDates = (message: string) =>
    message.replace(ISO_DATE_PATTERN, (iso) =>
        new Date(iso).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
        }),
    );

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
    return { banner: formatIsoDates(error.message), fields: {} };
};
