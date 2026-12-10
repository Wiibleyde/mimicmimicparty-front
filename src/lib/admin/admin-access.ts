import type { Account } from "@/lib/api/auth";

export const ADMIN_FORBIDDEN_CODE = "FORBIDDEN";
export const ADMIN_FORBIDDEN_MESSAGE =
    "Ce compte n'a pas accès à la console admin. Accès réservé aux administrateurs et modérateurs.";

const ROLE_LABELS: Record<Account["role"], string> = {
    PLAYER: "Joueur",
    MODERATOR: "Modérateur",
    ADMIN: "Administrateur",
};

const ADMIN_ROLES: readonly Account["role"][] = ["MODERATOR", "ADMIN"];

export const canAccessAdmin = (account: Account | null): account is Account =>
    account !== null && ADMIN_ROLES.includes(account.role);

export const roleLabel = (role: Account["role"]) => ROLE_LABELS[role];
