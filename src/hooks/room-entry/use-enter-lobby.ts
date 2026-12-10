import { useNavigate } from "@tanstack/react-router";
import type { RoomAdmission } from "@/lib/api/rooms";
import { storeLobbySession } from "@/lib/lobby/session";
import type { PlayerColorId } from "@/lib/player-colors";

type EntryProfile = {
    pseudo: string;
    color: PlayerColorId;
};

export const useEnterLobby = () => {
    const navigate = useNavigate();

    return (admission: RoomAdmission, { pseudo, color }: EntryProfile) => {
        const admitted = admission.players.find((player) => player.id === admission.playerId);
        storeLobbySession(admission.code, {
            pseudo: admitted?.nickname ?? pseudo,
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
