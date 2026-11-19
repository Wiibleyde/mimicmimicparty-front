import { type ClockSync, measureClockSample } from "@/lib/ws/clock-sync";

export const CLOCK_SYNC_SAMPLE_COUNT = 10;
const CLOCK_SYNC_MAX_BURST_PINGS = CLOCK_SYNC_SAMPLE_COUNT * 2;

export type HeartbeatConfig = {
    intervalMs: number;
    timeoutMs: number;
    clockSyncIntervalMs: number;
};

export type HeartbeatCallbacks = {
    onTimeout: () => void;
    onLatency: (latencyMs: number) => void;
    onClockOffset: (offsetMs: number) => void;
};

/**
 * Ping applicatif d'une socket : heartbeat régulier, délai de pong, et rafale initiale de pings
 * espacés pour estimer l'horloge du serveur. `clockSync` est partagé entre les reconnexions.
 */
export function createHeartbeat(
    ws: WebSocket,
    config: HeartbeatConfig,
    clockSync: ClockSync,
    callbacks: HeartbeatCallbacks,
) {
    let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
    let pongTimer: ReturnType<typeof setTimeout> | undefined;
    let clockSyncTimer: ReturnType<typeof setTimeout> | undefined;
    let pingSentAt = 0;
    let burstPingsLeft = 0;

    const sendPing = () => {
        if (ws.readyState !== WebSocket.OPEN || pongTimer) return;
        clearTimeout(clockSyncTimer);
        pingSentAt = performance.now();
        ws.send(JSON.stringify({ type: "ping", payload: { ts: Date.now() } }));
        // Pas d'attente du handshake de fermeture, qui peut traîner sur un réseau coupé.
        pongTimer = setTimeout(callbacks.onTimeout, config.timeoutMs);
    };

    return {
        start() {
            burstPingsLeft = CLOCK_SYNC_MAX_BURST_PINGS;
            sendPing();
            heartbeatTimer = setInterval(sendPing, config.intervalMs);
        },
        stop() {
            clearInterval(heartbeatTimer);
            clearTimeout(clockSyncTimer);
            clearTimeout(pongTimer);
            pongTimer = undefined;
        },
        handlePong(serverTs: number) {
            if (pongTimer === undefined) return;
            clearTimeout(pongTimer);
            pongTimer = undefined;
            const rttMs = performance.now() - pingSentAt;
            callbacks.onLatency(Math.round(rttMs));
            const sample = measureClockSample(rttMs, serverTs, Date.now());
            if (sample) {
                clockSync.add(sample);
                callbacks.onClockOffset(clockSync.offsetMs() ?? 0);
            }
            burstPingsLeft -= 1;
            if (burstPingsLeft > 0 && !clockSync.isFull()) {
                clockSyncTimer = setTimeout(sendPing, config.clockSyncIntervalMs);
            }
        },
    };
}
