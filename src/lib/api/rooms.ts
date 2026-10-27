export type Player = {
    id: string;
    nickname: string;
};

export type RoomAdmission = {
    code: string;
    playerId: string;
    hostId: string;
    players: Player[];
    token: string;
};

export type JoinRoomErrorCode =
    | "INVALID_REQUEST"
    | "ROOM_NOT_FOUND"
    | "GAME_STARTED"
    | "ROOM_FULL"
    | "NICKNAME_TAKEN"
    | "NETWORK_ERROR";

export class JoinRoomError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "JoinRoomError";
        this.code = code;
    }
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export async function joinRoom(code: string, nickname: string): Promise<RoomAdmission> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}/rooms/${code}/join`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nickname }),
        });
    } catch {
        throw new JoinRoomError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }

    const body = await response.json();

    if (!response.ok) {
        throw new JoinRoomError(body.error.code, body.error.message);
    }

    return body as RoomAdmission;
}
