import { apiUrl } from "./url";

class ApiError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "ApiError";
        this.code = code;
    }
}

export async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new ApiError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new ApiError(
            body?.error?.code ?? `HTTP_${response.status}`,
            body?.error?.message ?? response.statusText,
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
