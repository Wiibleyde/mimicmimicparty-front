const STORAGE_KEY = "server-clock-offset-ms";

/** Dernier décalage mesuré dans cet onglet, 0 sans mesure. */
export function getStoredClockOffset(): number {
    try {
        const offsetMs = Number(sessionStorage.getItem(STORAGE_KEY));
        return Number.isFinite(offsetMs) ? offsetMs : 0;
    } catch {
        return 0;
    }
}

export function setStoredClockOffset(offsetMs: number): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, String(offsetMs));
    } catch {}
}
