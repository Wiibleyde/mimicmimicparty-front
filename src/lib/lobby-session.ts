import type { PlayerColorId } from "@/components/custom/color-picker";

type LobbySession = {
    pseudo: string;
    color: PlayerColorId;
    token: string;
    sessionToken: string;
    playerId: string;
    hostId: string;
};

const storageKey = (roomCode: string) => `lobby-session:${roomCode}`;

export const storeLobbySession = (roomCode: string, session: LobbySession) => {
    sessionStorage.setItem(storageKey(roomCode), JSON.stringify(session));
};

export const clearLobbySession = (roomCode: string) => {
    sessionStorage.removeItem(storageKey(roomCode));
};

export const getLobbySession = (roomCode: string): LobbySession | null => {
    const raw = sessionStorage.getItem(storageKey(roomCode));
    if (!raw) return null;

    try {
        return JSON.parse(raw) as LobbySession;
    } catch {
        return null;
    }
};
