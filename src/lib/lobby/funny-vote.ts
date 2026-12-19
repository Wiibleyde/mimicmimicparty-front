import type { RoomPlayer } from "@/lib/ws/protocol";

export const funnyVoteCandidates = (players: RoomPlayer[], selfId: string | undefined) =>
    players.filter((player) => player.connected && player.id !== selfId);
