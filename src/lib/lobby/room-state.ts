import type { RoomPlayer } from "@/lib/ws/protocol";

export type RoomState = {
    hostId: string;
    players: RoomPlayer[];
};

export const nicknameOf = (roomState: RoomState | null, playerId: string) =>
    roomState?.players.find((player) => player.id === playerId)?.nickname ?? "Un joueur";
