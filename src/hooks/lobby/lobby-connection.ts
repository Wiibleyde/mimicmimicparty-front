import type { UseWebSocketResult } from "@/hooks/realtime/use-web-socket";

export type LobbyConnection = Pick<
    UseWebSocketResult,
    "status" | "retryInMs" | "retryNow" | "send" | "serverNow"
>;

export const INITIAL_LOBBY_CONNECTION: LobbyConnection = {
    status: "connecting",
    retryInMs: null,
    retryNow: () => {},
    send: () => false,
    serverNow: () => Date.now(),
};
