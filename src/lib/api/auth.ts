import { apiUrl } from "./url";

export type AccountRole = "PLAYER" | "MODERATOR" | "ADMIN";

export type Account = {
    id: string;
    email: string;
    pseudo: string;
    avatarUrl: string | null;
    role: AccountRole;
};

export type Credentials = {
    email: string;
    password: string;
};

export type Registration = Credentials & {
    pseudo: string;
};

export class AuthError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "AuthError";
        this.code = code;
    }
}

const UNAUTHENTICATED_STATUS = 401;

async function requestAuthApi(path: string, init?: RequestInit): Promise<Response> {
    try {
        return await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new AuthError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
}

async function throwIfFailed(response: Response): Promise<void> {
    if (response.ok) return;
    const body = await response.json().catch(() => null);
    throw new AuthError(
        body?.error?.code ?? `HTTP_${response.status}`,
        body?.error?.message ?? response.statusText,
    );
}

async function readAccount(response: Response): Promise<Account> {
    await throwIfFailed(response);
    return response.json();
}

const postJson = (path: string, payload: Credentials | Registration) =>
    requestAuthApi(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

export const registerAccount = async (registration: Registration) =>
    readAccount(await postJson("/auth/register", registration));

export const loginAccount = async (credentials: Credentials) =>
    readAccount(await postJson("/auth/login", credentials));

export async function logoutAccount(): Promise<void> {
    await throwIfFailed(await requestAuthApi("/auth/logout", { method: "POST" }));
}

export async function fetchCurrentAccount(): Promise<Account | null> {
    const response = await requestAuthApi("/auth/me");
    if (response.status === UNAUTHENTICATED_STATUS) return null;
    return readAccount(response);
}
