import { describe, expect, it } from "vitest";
import type { Account } from "@/lib/api/auth";
import { canAccessAdmin, roleLabel } from "./admin-access";

const account = (role: Account["role"]): Account => ({
    id: "1",
    email: "a@b.c",
    pseudo: "Alice",
    avatarUrl: null,
    role,
});

describe("canAccessAdmin", () => {
    it("refuse l'absence de compte et le rôle joueur", () => {
        expect(canAccessAdmin(null)).toBe(false);
        expect(canAccessAdmin(account("PLAYER"))).toBe(false);
    });

    it("accepte les modérateurs et les administrateurs", () => {
        expect(canAccessAdmin(account("MODERATOR"))).toBe(true);
        expect(canAccessAdmin(account("ADMIN"))).toBe(true);
    });
});

describe("roleLabel", () => {
    it("traduit le rôle en français", () => {
        expect(roleLabel("MODERATOR")).toBe("Modérateur");
        expect(roleLabel("ADMIN")).toBe("Administrateur");
    });
});
