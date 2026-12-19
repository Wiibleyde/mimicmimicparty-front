import { useCallback, useEffect, useRef, useState } from "react";
import type { ServerMessage } from "@/lib/ws/protocol";
import {
    openSocketConnection,
    type SocketConnection,
    type SocketConnectionStatus,
    type SocketReconnect,
} from "@/lib/ws/socket-connection";
import { getStoredClockOffset, setStoredClockOffset } from "@/lib/ws/stored-clock-offset";

const DEFAULT_HEARTBEAT_INTERVAL_MS = 10_000;
const DEFAULT_HEARTBEAT_TIMEOUT_MS = 5_000;
const DEFAULT_CLOCK_SYNC_INTERVAL_MS = 300;
const DEFAULT_RECONNECT_BASE_DELAY_MS = 500;
const DEFAULT_RECONNECT_MAX_DELAY_MS = 30_000;

export type UseWebSocketOptions = {
    reconnect?: SocketReconnect;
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
    status: SocketConnectionStatus;
    latencyMs: number | null;
    clockOffsetMs: number | null;
    /** Heure du serveur estimée, en ms epoch. Avant la première mesure, part du dernier décalage de l'onglet. */
    serverNow: () => number;
    /** Temps restant avant la prochaine tentative de reconnexion, `null` hors statut `reconnecting`. */
    retryInMs: number | null;
    /** Envoie un message. Retourne `false` si la connexion n'est pas ouverte. */
    send: SocketConnection["send"];
    retryNow: () => void;
};

export function useWebSocket(url: string, options: UseWebSocketOptions = {}): UseWebSocketResult {
    const {
        heartbeatIntervalMs = DEFAULT_HEARTBEAT_INTERVAL_MS,
        heartbeatTimeoutMs = DEFAULT_HEARTBEAT_TIMEOUT_MS,
        clockSyncIntervalMs = DEFAULT_CLOCK_SYNC_INTERVAL_MS,
        reconnectBaseDelayMs = DEFAULT_RECONNECT_BASE_DELAY_MS,
        reconnectMaxDelayMs = DEFAULT_RECONNECT_MAX_DELAY_MS,
    } = options;

    const [status, setStatus] = useState<SocketConnectionStatus>("connecting");
    const [latencyMs, setLatencyMs] = useState<number | null>(null);
    const [clockOffsetMs, setClockOffsetMs] = useState<number | null>(null);
    const [retryInMs, setRetryInMs] = useState<number | null>(null);
    const clockOffsetRef = useRef(0);
    const connectionRef = useRef<SocketConnection | null>(null);
    const reconnectRef = useRef(options.reconnect);
    const startWithReconnectRef = useRef(options.startWithReconnect ?? false);
    const onMessageRef = useRef(options.onMessage);

    useEffect(() => {
        onMessageRef.current = options.onMessage;
        reconnectRef.current = options.reconnect;
    });

    useEffect(() => {
        clockOffsetRef.current = getStoredClockOffset();
        setClockOffsetMs(null);
        const connection = openSocketConnection(
            {
                url,
                getReconnect: () => reconnectRef.current,
                startWithReconnect: startWithReconnectRef.current,
                heartbeat: {
                    intervalMs: heartbeatIntervalMs,
                    timeoutMs: heartbeatTimeoutMs,
                    clockSyncIntervalMs,
                },
                reconnectBaseDelayMs,
                reconnectMaxDelayMs,
            },
            {
                onStatus: setStatus,
                onLatency: setLatencyMs,
                onClockOffset: (offsetMs) => {
                    clockOffsetRef.current = offsetMs;
                    setStoredClockOffset(offsetMs);
                    setClockOffsetMs(offsetMs);
                },
                onRetryIn: setRetryInMs,
                onMessage: (message) => onMessageRef.current?.(message),
            },
        );
        connectionRef.current = connection;

        return () => {
            connection.dispose();
            connectionRef.current = null;
        };
    }, [
        url,
        heartbeatIntervalMs,
        heartbeatTimeoutMs,
        clockSyncIntervalMs,
        reconnectBaseDelayMs,
        reconnectMaxDelayMs,
    ]);

    const send = useCallback<SocketConnection["send"]>(
        (message) => connectionRef.current?.send(message) ?? false,
        [],
    );

    const serverNow = useCallback(() => Date.now() + clockOffsetRef.current, []);

    const retryNow = useCallback(() => connectionRef.current?.retryNow(), []);

    return { status, latencyMs, clockOffsetMs, serverNow, retryInMs, send, retryNow };
}
