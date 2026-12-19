import { ApiError, jsonRequest, requestApi } from "./api-request";

type AccountRole = "PLAYER" | "MODERATOR" | "ADMIN";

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

export class AuthError extends ApiError {}

const UNAUTHENTICATED_STATUS = 401;

const requestAuthApi = <T>(path: string, init?: RequestInit) =>
    requestApi<T>(path, init, AuthError);

export const registerAccount = (registration: Registration) =>
    requestAuthApi<Account>("/auth/register", jsonRequest("POST", registration));

export const loginAccount = (credentials: Credentials) =>
    requestAuthApi<Account>("/auth/login", jsonRequest("POST", credentials));

export async function logoutAccount(): Promise<void> {
    await requestAuthApi<void>("/auth/logout", { method: "POST" });
}

export async function fetchCurrentAccount(): Promise<Account | null> {
    try {
        return await requestAuthApi<Account>("/auth/me");
    } catch (error) {
        if (error instanceof AuthError && error.status === UNAUTHENTICATED_STATUS) return null;
        throw error;
    }
}
