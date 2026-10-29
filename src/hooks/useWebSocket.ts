import { useCallback, useEffect, useRef, useState } from "react";
import { createClockSync, measureClockSample } from "../lib/clock-sync";
import { errorReporter } from "../lib/sentry";
import { type ClientMessage, parseServerMessage, type ServerMessage } from "../lib/ws/protocol";

const REPORT_UNREACHABLE_AFTER_ATTEMPTS = 5;
const CLOCK_SYNC_SAMPLE_COUNT = 10;
const RETRY_COUNTDOWN_TICK_MS = 250;

export type ConnectionStatus = "connecting" | "open" | "reconnecting";

export type UseWebSocketOptions = {
    onMessage?: (message: ServerMessage) => void;
    heartbeatIntervalMs?: number;
    heartbeatTimeoutMs?: number;
    clockSyncIntervalMs?: number;
    reconnectBaseDelayMs?: number;
    reconnectMaxDelayMs?: number;
};

export type UseWebSocketResult = {
    status: ConnectionStatus;
    latencyMs: number | null;
    clockOffsetMs: number | null;
    /** Heure du serveur estimée, en ms epoch. Vaut `Date.now()` tant qu'aucune mesure n'a abouti. */
    serverNow: () => number;
    /** Temps restant avant la prochaine tentative de reconnexion, `null` hors statut `reconnecting`. */
    retryInMs: number | null;
    /** Envoie un message. Retourne `false` si la connexion n'est pas ouverte. */
    send: (message: ClientMessage) => boolean;
    /** Tente une reconnexion immédiate, sans attendre le délai programmé. */
    retryNow: () => void;
};

export function useWebSocket(url: string, options: UseWebSocketOptions = {}): UseWebSocketResult {
    const {
        heartbeatIntervalMs = 10_000,
        heartbeatTimeoutMs = 5_000,
        clockSyncIntervalMs = 300,
        reconnectBaseDelayMs = 500,
        reconnectMaxDelayMs = 30_000,
    } = options;

    const [status, setStatus] = useState<ConnectionStatus>("connecting");
    const [latencyMs, setLatencyMs] = useState<number | null>(null);
    const [clockOffsetMs, setClockOffsetMs] = useState<number | null>(null);
    const clockOffsetRef = useRef(0);
    const [retryInMs, setRetryInMs] = useState<number | null>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const retryNowRef = useRef(() => {});

    const onMessageRef = useRef(options.onMessage);
    useEffect(() => {
        onMessageRef.current = options.onMessage;
    });

    useEffect(() => {
        let disposed = false;
        let attempt = 0;
        let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
        let countdownTimer: ReturnType<typeof setInterval> | undefined;
        let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
        let pongTimer: ReturnType<typeof setTimeout> | undefined;
        let clockSyncTimer: ReturnType<typeof setTimeout> | undefined;
        const clockSync = createClockSync(CLOCK_SYNC_SAMPLE_COUNT);

        const stopHeartbeat = () => {
            clearInterval(heartbeatTimer);
            clearTimeout(clockSyncTimer);
            clearTimeout(pongTimer);
            pongTimer = undefined;
        };

        const stopCountdown = () => {
            clearInterval(countdownTimer);
            countdownTimer = undefined;
            setRetryInMs(null);
        };

        const scheduleReconnect = (delayMs: number) => {
            const nextAttemptAt = Date.now() + delayMs;
            setRetryInMs(delayMs);
            countdownTimer = setInterval(() => {
                setRetryInMs(Math.max(0, nextAttemptAt - Date.now()));
            }, RETRY_COUNTDOWN_TICK_MS);
            reconnectTimer = setTimeout(connect, delayMs);
        };

        const connect = () => {
            clearTimeout(reconnectTimer);
            stopCountdown();

            const ws = new WebSocket(url);
            socketRef.current = ws;

            const sendPing = () => {
                if (ws.readyState !== WebSocket.OPEN || pongTimer) return;
                ws.send(JSON.stringify({ type: "ping", payload: { ts: Date.now() } }));
                // Pas d'attente du handshake de fermeture, qui peut traîner sur un réseau coupé.
                pongTimer = setTimeout(() => {
                    ws.onclose = null;
                    ws.onmessage = null;
                    ws.close();
                    handleClose();
                }, heartbeatTimeoutMs);
            };

            ws.onopen = () => {
                attempt = 0;
                setStatus("open");
                clockSync.reset();
                sendPing();
                heartbeatTimer = setInterval(sendPing, heartbeatIntervalMs);
            };

            ws.onmessage = (event) => {
                const message = parseServerMessage(event.data);
                if (!message) {
                    errorReporter.warn("Invalid WebSocket message from server");
                    return;
                }
                if (message.type === "pong") {
                    clearTimeout(pongTimer);
                    pongTimer = undefined;
                    const receivedAt = Date.now();
                    setLatencyMs(receivedAt - message.payload.ts);
                    clockSync.add(
                        measureClockSample(
                            message.payload.ts,
                            message.payload.serverTs,
                            receivedAt,
                        ),
                    );
                    const offsetMs = clockSync.offsetMs() ?? 0;
                    clockOffsetRef.current = offsetMs;
                    setClockOffsetMs(offsetMs);
                    if (!clockSync.isFull()) {
                        clockSyncTimer = setTimeout(sendPing, clockSyncIntervalMs);
                    }
                }
                onMessageRef.current?.(message);
            };

            const handleClose = () => {
                stopHeartbeat();
                if (socketRef.current === ws) socketRef.current = null;
                if (disposed) return;
                setStatus("reconnecting");
                // Jitter pour éviter que tous les clients se reconnectent en même temps.
                const delay = Math.min(reconnectMaxDelayMs, reconnectBaseDelayMs * 2 ** attempt);
                attempt += 1;
                if (attempt === REPORT_UNREACHABLE_AFTER_ATTEMPTS) {
                    errorReporter.warn("WebSocket server unreachable", {
                        attempts: String(attempt),
                    });
                }
                scheduleReconnect(delay / 2 + Math.random() * (delay / 2));
            };

            ws.onclose = handleClose;
        };

        retryNowRef.current = () => {
            if (disposed) return;
            connect();
        };

        setStatus("connecting");
        // Démarrage différé : en dev, StrictMode monte/nettoie/remonte l'effet une fois pour
        // tester le cleanup. Une connexion immédiate enverrait la requête d'upgrade (avec le
        // token, à usage unique côté back) avant que ce premier montage ne soit annulé.
        const startTimer = setTimeout(connect, 0);

        return () => {
            disposed = true;
            clearTimeout(startTimer);
            clearTimeout(reconnectTimer);
            stopCountdown();
            stopHeartbeat();
            socketRef.current?.close();
            socketRef.current = null;
        };
    }, [
        url,
        heartbeatIntervalMs,
        heartbeatTimeoutMs,
        clockSyncIntervalMs,
        reconnectBaseDelayMs,
        reconnectMaxDelayMs,
    ]);

    const send = useCallback((message: ClientMessage) => {
        const ws = socketRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return false;
        ws.send(JSON.stringify(message));
        return true;
    }, []);

    const serverNow = useCallback(() => Date.now() + clockOffsetRef.current, []);

    const retryNow = useCallback(() => retryNowRef.current(), []);

    return { status, latencyMs, clockOffsetMs, serverNow, retryInMs, send, retryNow };
}
