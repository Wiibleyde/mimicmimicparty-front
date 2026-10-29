import type { PlayerColorId } from "@/components/custom/color-picker";

export type ClientMessage =
    | { type: "ping"; payload: { ts: number } }
    | { type: "lobby_ready"; payload: { ready: boolean } }
    | { type: "echo"; payload: { text: string } };

export type RoomPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    lobbyReady: boolean;
};

export type ServerMessage =
    | { type: "welcome"; payload: { clientId: string } }
    | { type: "pong"; payload: { ts: number } }
    | { type: "echo"; payload: { text: string } }
    | { type: "error"; payload: { code: ErrorCode; message: string } }
    | {
          type: "players_updated";
          payload: { hostId: string; players: RoomPlayer[] };
      };

export type ErrorCode =
    | "INVALID_JSON"
    | "INVALID_MESSAGE"
    | "NOT_HOST"
    | "GAME_ALREADY_STARTED"
    | "PLAYERS_NOT_READY";

const SERVER_MESSAGE_TYPES = new Set<string>([
    "welcome",
    "pong",
    "echo",
    "error",
    "players_updated",
]);

export function parseServerMessage(raw: unknown): ServerMessage | null {
    if (typeof raw !== "string") return null;
    try {
        const data: unknown = JSON.parse(raw);
        if (
            typeof data === "object" &&
            data !== null &&
            "type" in data &&
            typeof data.type === "string" &&
            SERVER_MESSAGE_TYPES.has(data.type)
        ) {
            return data as ServerMessage;
        }
    } catch {}
    return null;
}
