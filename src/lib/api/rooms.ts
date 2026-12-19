import type { PlayerColorId } from "@/lib/player-colors";
import { ApiError, jsonRequest, requestApi } from "./api-request";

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

export class RoomError extends ApiError {}

const requestRoomApi = <T>(path: string, init?: RequestInit) =>
    requestApi<T>(path, init, RoomError);

const postRoomAdmission = (path: string, nickname: string, color: PlayerColorId) =>
    requestRoomApi<RoomAdmission>(path, jsonRequest("POST", { nickname, color }));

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
