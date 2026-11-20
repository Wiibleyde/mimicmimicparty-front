import { useNavigate } from "@tanstack/react-router";
import type { PlayerColorId } from "@/components/custom/color-picker";
import type { RoomAdmission } from "@/lib/api/rooms";
import { storeLobbySession } from "@/lib/lobby/session";

type EntryProfile = {
    pseudo: string;
    color: PlayerColorId;
};

export const useEnterLobby = () => {
    const navigate = useNavigate();

    return (admission: RoomAdmission, { pseudo, color }: EntryProfile) => {
        storeLobbySession(admission.code, {
            pseudo,
            color,
            token: admission.token,
            sessionToken: admission.sessionToken,
            playerId: admission.playerId,
            hostId: admission.hostId,
        });
        navigate({
            to: "/lobby/$roomCode",
            params: { roomCode: admission.code },
        });
    };
};
