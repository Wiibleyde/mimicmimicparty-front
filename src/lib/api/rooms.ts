import type { PlayerColorId } from "@/lib/player-colors";
import { apiUrl } from "./url";

type Player = {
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
    sessionToken: string;
};

export type RoomPreview = {
    code: string;
    capacity: number;
    hostNickname: string;
    players: { nickname: string; color: PlayerColorId }[];
};

export class RoomError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "RoomError";
        this.code = code;
    }
}

async function requestRoomApi<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new RoomError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }

    const body = await response.json();

    if (!response.ok) {
        throw new RoomError(body.error.code, body.error.message);
    }

    return body as T;
}

const postRoomAdmission = (path: string, nickname: string, color: PlayerColorId) =>
    requestRoomApi<RoomAdmission>(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, color }),
    });

export function fetchRoomPreview(code: string): Promise<RoomPreview> {
    return requestRoomApi<RoomPreview>(`/rooms/${code}`);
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
