import type { PlayerColorId } from "@/lib/player-colors";
import { clearStoredReady } from "./ready-storage";

type LobbySession = {
    pseudo: string;
    color: PlayerColorId;
    token: string;
    sessionToken: string;
    tokenConsumed?: boolean;
    keepTakesConsent?: boolean;
    hiddenCameraIds?: string[];
    playerId: string;
    hostId: string;
};

const REQUIRED_STRING_FIELDS = ["pseudo", "color", "token", "sessionToken", "playerId", "hostId"];

const storageKey = (roomCode: string) => `lobby-session:${roomCode}`;

export const storeLobbySession = (roomCode: string, session: LobbySession) => {
    sessionStorage.setItem(storageKey(roomCode), JSON.stringify(session));
};

export const getLobbySession = (roomCode: string): LobbySession | null => {
    const raw = sessionStorage.getItem(storageKey(roomCode));
    if (!raw) return null;

    try {
        const session: Record<string, unknown> | null = JSON.parse(raw);
        if (
            !session ||
            REQUIRED_STRING_FIELDS.some((field) => typeof session[field] !== "string")
        ) {
            return null;
        }
        return session as LobbySession;
    } catch {
        return null;
    }
};

export const markTokenConsumed = (roomCode: string) => {
    const session = getLobbySession(roomCode);
    if (session) storeLobbySession(roomCode, { ...session, tokenConsumed: true });
};

export const storeKeepTakes = (roomCode: string, keepTakesConsent: boolean) => {
    const session = getLobbySession(roomCode);
    if (session) storeLobbySession(roomCode, { ...session, keepTakesConsent });
};

export const storeHiddenCameras = (roomCode: string, hiddenCameraIds: string[]) => {
    const session = getLobbySession(roomCode);
    if (session) storeLobbySession(roomCode, { ...session, hiddenCameraIds });
};

export const clearLobbySession = (roomCode: string) => {
    const session = getLobbySession(roomCode);
    if (session) clearStoredReady(roomCode, session.playerId);
    sessionStorage.removeItem(storageKey(roomCode));
};
