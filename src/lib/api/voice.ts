import { requestApi } from "./api-request";
import { sessionRequest } from "./session-request";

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
