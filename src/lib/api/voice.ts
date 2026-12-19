import { jsonRequest, requestApi } from "./api-request";

const sessionRequest = (method: string, sessionToken: string, payload: unknown): RequestInit => {
    const init = jsonRequest(method, payload);
    return { ...init, headers: { ...init.headers, Authorization: `Bearer ${sessionToken}` } };
};

export const fetchVoiceToken = (code: string, sessionToken: string) =>
    requestApi<{ url: string; token: string }>(
        "/voice/token",
        sessionRequest("POST", sessionToken, { code }),
    );

export const setPlayerVoiceMuted = (
    code: string,
    sessionToken: string,
    playerId: string,
    muted: boolean,
) =>
    requestApi<null>(
        `/voice/players/${playerId}/mute`,
        sessionRequest("PUT", sessionToken, { code, muted }),
    );
