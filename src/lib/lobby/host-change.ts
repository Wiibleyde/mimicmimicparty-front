import type { RoomPlayer } from "@/lib/ws/protocol";
import type { RoomState } from "./room-state";

export type HostChangeNotice = {
    previousHostNickname: string;
    newHostNickname: string;
    newHostColor: RoomPlayer["color"];
};

export function detectHostChange(
    previous: RoomState | null,
    next: RoomState | null,
): HostChangeNotice | null {
    if (!previous || !next || previous.hostId === next.hostId) return null;
    const previousHost = previous.players.find((player) => player.id === previous.hostId);
    const newHost = next.players.find((player) => player.id === next.hostId);
    if (!previousHost || !newHost) return null;
    return {
        previousHostNickname: previousHost.nickname,
        newHostNickname: newHost.nickname,
        newHostColor: newHost.color,
    };
}
