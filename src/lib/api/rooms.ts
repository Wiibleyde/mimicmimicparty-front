import type { PlayerColorId } from "@/components/custom/color-picker";

export type Player = {
    id: string;
    nickname: string;
    color: PlayerColorId;
};

export type RoomAdmission = {
    code: string;
    playerId: string;
    hostId: string;
    players: Player[];
    token: string;
};

export type RoomErrorCode =
    | "INVALID_REQUEST"
    | "ROOM_NOT_FOUND"
    | "GAME_STARTED"
    | "ROOM_FULL"
    | "NICKNAME_TAKEN"
    | "NETWORK_ERROR";

export class RoomError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "RoomError";
        this.code = code;
    }
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function postRoomAdmission(
    path: string,
    nickname: string,
    color: PlayerColorId,
): Promise<RoomAdmission> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nickname, color }),
        });
    } catch {
        throw new RoomError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }

    const body = await response.json();

    if (!response.ok) {
        throw new RoomError(body.error.code, body.error.message);
    }

    return body as RoomAdmission;
}

export function joinRoom(
    code: string,
    nickname: string,
    color: PlayerColorId,
): Promise<RoomAdmission> {
    return postRoomAdmission(`/rooms/${code}/join`, nickname, color);
}

export function createRoom(nickname: string, color: PlayerColorId): Promise<RoomAdmission> {
    return postRoomAdmission("/rooms/create", nickname, color);
}
