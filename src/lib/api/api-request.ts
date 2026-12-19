import { apiUrl } from "./url";

const NO_RESPONSE_MESSAGE = "Impossible de joindre le serveur.";
const UNREADABLE_RESPONSE_MESSAGE = "Le serveur ne répond pas correctement, réessaie.";

export class ApiError extends Error {
    code: string;
    status: number;

    constructor(code: string, message: string, status = 0) {
        super(message);
        this.name = new.target.name;
        this.code = code;
        this.status = status;
    }
}

type ApiErrorClass = new (code: string, message: string, status?: number) => ApiError;

export async function requestApi<T>(
    path: string,
    init?: RequestInit,
    ErrorClass: ApiErrorClass = ApiError,
): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new ErrorClass("NETWORK_ERROR", NO_RESPONSE_MESSAGE);
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new ErrorClass(
            body?.error?.code ?? `HTTP_${response.status}`,
            body?.error?.message || UNREADABLE_RESPONSE_MESSAGE,
            response.status,
        );
    }
    return body as T;
}

export function jsonRequest(method: string, payload: unknown): RequestInit {
    return {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    };
}
