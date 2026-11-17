import { useCallback, useEffect, useRef, useState } from "react";
import { createClockSync, measureClockSample } from "@/lib/clock-sync";
import { errorReporter } from "@/lib/sentry";
import { type ClientMessage, parseServerMessage, type ServerMessage } from "@/lib/ws/protocol";

const REPORT_UNREACHABLE_AFTER_ATTEMPTS = 5;
const CLOCK_SYNC_SAMPLE_COUNT = 10;
const CLOCK_SYNC_MAX_BURST_PINGS = CLOCK_SYNC_SAMPLE_COUNT * 2;
const RETRY_COUNTDOWN_TICK_MS = 250;

const REPLACED_CLOSE_CODE = 1000;

export type ConnectionStatus = "connecting" | "open" | "reconnecting" | "replaced";

export type UseWebSocketReconnect = {
    url: string;
    handshake: ClientMessage;
};

export type UseWebSocketOptions = {
    reconnect?: UseWebSocketReconnect;
    /** Ouvre `reconnect` dès la première connexion : le token initial de `url` est déjà consommé. */
    startWithReconnect?: boolean;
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
    const reconnectRef = useRef(options.reconnect);
    const startWithReconnectRef = useRef(options.startWithReconnect ?? false);

    const onMessageRef = useRef(options.onMessage);
    useEffect(() => {
        onMessageRef.current = options.onMessage;
        reconnectRef.current = options.reconnect;
    });

    useEffect(() => {
        let disposed = false;
        let attempt = 0;
        let initialUrlUsed = startWithReconnectRef.current;
        let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
        let countdownTimer: ReturnType<typeof setInterval> | undefined;
        let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
        let pongTimer: ReturnType<typeof setTimeout> | undefined;
        let clockSyncTimer: ReturnType<typeof setTimeout> | undefined;
        let pingSentAt = 0;
        let burstPingsLeft = 0;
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
            stopHeartbeat();

            const previous = socketRef.current;
            if (previous) {
                previous.onopen = null;
                previous.onmessage = null;
                previous.onclose = null;
                previous.close();
            }

            const reconnect = initialUrlUsed ? reconnectRef.current : undefined;
            initialUrlUsed = true;
            const ws = new WebSocket(reconnect?.url ?? url);
            socketRef.current = ws;

            const sendPing = () => {
                if (ws.readyState !== WebSocket.OPEN || pongTimer) return;
                clearTimeout(clockSyncTimer);
                pingSentAt = performance.now();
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
                burstPingsLeft = CLOCK_SYNC_MAX_BURST_PINGS;
                if (reconnect) ws.send(JSON.stringify(reconnect.handshake));
                setStatus("open");
                sendPing();
                heartbeatTimer = setInterval(sendPing, heartbeatIntervalMs);
            };

            ws.onmessage = (event) => {
                const message = parseServerMessage(event.data);
                if (!message) {
                    errorReporter.warn("Invalid WebSocket message from server");
                    return;
                }
                if (message.type === "pong" && pongTimer !== undefined) {
                    clearTimeout(pongTimer);
                    pongTimer = undefined;
                    const rttMs = performance.now() - pingSentAt;
                    setLatencyMs(Math.round(rttMs));
                    const sample = measureClockSample(rttMs, message.payload.serverTs, Date.now());
                    if (sample) {
                        clockSync.add(sample);
                        const offsetMs = clockSync.offsetMs() ?? 0;
                        clockOffsetRef.current = offsetMs;
                        setClockOffsetMs(offsetMs);
                    }
                    burstPingsLeft -= 1;
                    if (burstPingsLeft > 0 && !clockSync.isFull()) {
                        clockSyncTimer = setTimeout(sendPing, clockSyncIntervalMs);
                    }
                }
                onMessageRef.current?.(message);
            };

            const handleClose = (event?: CloseEvent) => {
                stopHeartbeat();
                if (socketRef.current === ws) socketRef.current = null;
                if (disposed) return;
                if (event?.code === REPLACED_CLOSE_CODE) {
                    setStatus("replaced");
                    return;
                }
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
            attempt = 0;
            connect();
        };

        clockOffsetRef.current = 0;
        setClockOffsetMs(null);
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
