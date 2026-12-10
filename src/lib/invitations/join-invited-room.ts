import { fetchRoomPreview, joinRoom } from "@/lib/api/rooms";
import { firstFreeColor } from "@/lib/player-colors";
import { takenColorsOf } from "@/lib/room-entry/join-steps";

export async function joinInvitedRoom(roomCode: string, pseudo: string) {
    const preview = await fetchRoomPreview(roomCode);
    const color = firstFreeColor(takenColorsOf(preview));
    const admission = await joinRoom(roomCode, pseudo, color);
    return { admission, color };
}
