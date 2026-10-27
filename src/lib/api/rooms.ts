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
    | "NICKNAME_TAKEN";

export type ApiError = {
    code: string;
    message: string;
};

export type JoinRoomResult = { ok: true; data: RoomAdmission } | { ok: false; error: ApiError };

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export async function joinRoom(code: string, nickname: string): Promise<JoinRoomResult> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}/rooms/${code}/join`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nickname }),
        });
    } catch {
        return {
            ok: false,
            error: {
                code: "NETWORK_ERROR",
                message: "Impossible de joindre le serveur.",
            },
        };
    }

    const body = await response.json();

    if (!response.ok) {
        return { ok: false, error: body.error as ApiError };
    }

    return { ok: true, data: body as RoomAdmission };
}
