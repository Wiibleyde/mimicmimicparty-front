import { jsonRequest } from "./api-request";

export const sessionRequest = (
    method: string,
    sessionToken: string,
    payload: unknown,
): RequestInit => {
    const init = jsonRequest(method, payload);
    return { ...init, headers: { ...init.headers, Authorization: `Bearer ${sessionToken}` } };
};
