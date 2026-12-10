import { fetchRoomPreview, joinRoom, RoomError } from "@/lib/api/rooms";
import { firstFreeColor } from "@/lib/player-colors";
import { takenColorsOf } from "@/lib/room-entry/join-steps";

const COLOR_TAKEN_CODE = "COLOR_TAKEN";

async function tryJoin(roomCode: string, pseudo: string) {
    const preview = await fetchRoomPreview(roomCode);
    const color = firstFreeColor(takenColorsOf(preview));
    const admission = await joinRoom(roomCode, pseudo, color);
    return { admission, color };
}

export async function joinInvitedRoom(roomCode: string, pseudo: string) {
    try {
        return await tryJoin(roomCode, pseudo);
    } catch (error) {
        if (error instanceof RoomError && error.code === COLOR_TAKEN_CODE) {
            return tryJoin(roomCode, pseudo);
        }
        throw error;
    }
}
