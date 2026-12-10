import { apiUrl } from "./url";

class AdminApiError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "AdminApiError";
        this.code = code;
    }
}

export async function requestAdmin<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new AdminApiError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new AdminApiError(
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
