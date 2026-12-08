const storageKey = (roomCode: string, playerId: string) => `lobby-ready:${roomCode}:${playerId}`;

export function getStoredReady(roomCode: string, playerId: string): boolean {
    try {
        return sessionStorage.getItem(storageKey(roomCode, playerId)) === "true";
    } catch {
        return false;
    }
}

export function clearStoredReady(roomCode: string, playerId: string): void {
    try {
        sessionStorage.removeItem(storageKey(roomCode, playerId));
    } catch {}
}

export function setStoredReady(roomCode: string, playerId: string, ready: boolean): void {
    try {
        sessionStorage.setItem(storageKey(roomCode, playerId), String(ready));
    } catch {
        // Stockage indisponible (navigation privée, quota) : l'état reste local à la session React.
    }
}
