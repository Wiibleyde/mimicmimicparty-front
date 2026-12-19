export type WatchSession = { sessionToken: string; nickname: string | null };

const storageKey = (roomCode: string) => `watch-session:${roomCode}`;

/** `localStorage` et non `sessionStorage` : rouvrir le lien garde la même session, donc le même vote. */
export const storeWatchSession = (roomCode: string, session: WatchSession) =>
    localStorage.setItem(storageKey(roomCode), JSON.stringify(session));

export function getWatchSession(roomCode: string): WatchSession | null {
    try {
        const session = JSON.parse(localStorage.getItem(storageKey(roomCode)) ?? "null");
        if (typeof session?.sessionToken !== "string") return null;
        const { sessionToken, nickname } = session;
        return { sessionToken, nickname: typeof nickname === "string" ? nickname : null };
    } catch {
        return null;
    }
}

export const clearWatchSession = (roomCode: string) =>
    localStorage.removeItem(storageKey(roomCode));
