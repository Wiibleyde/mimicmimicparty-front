import { requestApi } from "./api-request";
import { sessionRequest } from "./session-request";

export const reportCamera = (code: string, sessionToken: string, playerId: string) =>
    requestApi<{ id: string }>(
        `/rooms/${code}/reports`,
        sessionRequest("POST", sessionToken, {
            target: { type: "PLAYER", playerId, camera: true },
            reason: "OTHER",
        }),
    );
