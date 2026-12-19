import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";

const PSEUDO_MIN_LENGTH = 3;
const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
const EMAIL_MAX_LENGTH = 254;

const PSEUDO_PATTERN = /^[\p{L}\p{N}_.\- ]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

type LoginField = "email" | "password";
export type RegisterField = LoginField | "pseudo" | "terms";

const validateEmail = (email: string) => {
    if (!email) return "Saisis ton e-mail";
    if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
        return "Adresse e-mail invalide";
    }
    return undefined;
};

export const validatePseudo = (pseudo: string) => {
    if (pseudo.length < PSEUDO_MIN_LENGTH) {
        return `Ton pseudo doit faire au moins ${PSEUDO_MIN_LENGTH} caractères.`;
    }
    if (pseudo.length > PSEUDO_MAX_LENGTH) {
        return `Ton pseudo doit faire ${PSEUDO_MAX_LENGTH} caractères au plus.`;
    }
    if (!PSEUDO_PATTERN.test(pseudo)) {
        return "Lettres, chiffres, espace, _, . et - uniquement.";
    }
    return undefined;
};

const validateNewPassword = (password: string) => {
    if (password.length < PASSWORD_MIN_LENGTH) {
        return `${PASSWORD_MIN_LENGTH} caractères minimum`;
    }
    if (password.length > PASSWORD_MAX_LENGTH) {
        return `${PASSWORD_MAX_LENGTH} caractères maximum`;
    }
    return undefined;
};

const compact = <Field extends string>(errors: FieldErrors<Field>): FieldErrors<Field> =>
    Object.fromEntries(
        Object.entries(errors).filter(([, message]) => message),
    ) as FieldErrors<Field>;

export const validateLogin = (email: string, password: string): FieldErrors<LoginField> =>
    compact({
        email: validateEmail(email),
        password: password ? undefined : "Saisis ton mot de passe",
    });

export const validateRegistration = (
    pseudo: string,
    email: string,
    password: string,
    termsAccepted: boolean,
): FieldErrors<RegisterField> =>
    compact({
        pseudo: validatePseudo(pseudo),
        email: validateEmail(email),
        password: validateNewPassword(password),
        terms: termsAccepted ? undefined : "Accepte les conditions pour continuer",
    });
