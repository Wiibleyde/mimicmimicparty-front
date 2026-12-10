import { describe, expect, it } from "vitest";
import { PSEUDO_MAX_LENGTH } from "@/lib/room-entry/limits";
import { PASSWORD_MAX_LENGTH, validateLogin, validateRegistration } from "./auth-validation";

describe("validateRegistration", () => {
    it("accepts a valid registration", () => {
        expect(validateRegistration("Alice", "alice@example.com", "correct-horse", true)).toEqual(
            {},
        );
    });

    it("rejects a pseudo that is too short, too long or has forbidden characters", () => {
        expect(validateRegistration("ab", "a@b.fr", "12345678", true).pseudo).toMatch(/au moins 3/);
        expect(
            validateRegistration("a".repeat(PSEUDO_MAX_LENGTH + 1), "a@b.fr", "12345678", true)
                .pseudo,
        ).toMatch(/20 caractères au plus/);
        expect(validateRegistration("Al!ce", "a@b.fr", "12345678", true).pseudo).toMatch(
            /uniquement/,
        );
    });

    it("accepts accented letters and separators in the pseudo", () => {
        expect(
            validateRegistration("Élodie_B.-2 ", "a@b.fr", "12345678", true).pseudo,
        ).toBeUndefined();
    });

    it("rejects an invalid or empty e-mail", () => {
        expect(validateRegistration("Alice", "", "12345678", true).email).toBe("Saisis ton e-mail");
        expect(validateRegistration("Alice", "alice@", "12345678", true).email).toMatch(
            /e-mail invalide/,
        );
    });

    it("requires the terms to be accepted", () => {
        expect(validateRegistration("Alice", "a@b.fr", "12345678", false).terms).toMatch(
            /Accepte les conditions/,
        );
    });

    it("rejects a password outside the length limits", () => {
        expect(validateRegistration("Alice", "a@b.fr", "1234567", true).password).toMatch(
            /8 caractères minimum/,
        );
        expect(
            validateRegistration("Alice", "a@b.fr", "a".repeat(PASSWORD_MAX_LENGTH + 1), true)
                .password,
        ).toMatch(/128 caractères maximum/);
    });
});

describe("validateLogin", () => {
    it("requires an e-mail and a password", () => {
        expect(validateLogin("", "")).toEqual({
            email: "Saisis ton e-mail",
            password: "Saisis ton mot de passe",
        });
    });

    it("does not enforce the password length so existing accounts can sign in", () => {
        expect(validateLogin("a@b.fr", "x")).toEqual({});
    });
});
