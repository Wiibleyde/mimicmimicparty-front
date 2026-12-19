import type { WatchSession } from "@/lib/public-vote/watch-session";
import { jsonRequest, requestApi } from "./api-request";

export const watchRoom = (code: string, nickname: string): Promise<WatchSession> =>
    requestApi<WatchSession>(
        `/rooms/${code}/watch`,
        jsonRequest("POST", nickname ? { nickname } : {}),
    );
