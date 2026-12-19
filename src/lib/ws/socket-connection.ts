import { errorReporter } from "@/lib/sentry";
import { createClockSync } from "@/lib/ws/clock-sync";
import {
    type AudienceClientMessage,
    type ClientMessage,
    parseServerMessage,
    type ServerMessage,
} from "@/lib/ws/protocol";
import { createRetryCountdown, reconnectDelayMs } from "@/lib/ws/reconnect-backoff";
import {
    CLOCK_SYNC_SAMPLE_COUNT,
    createHeartbeat,
    type HeartbeatConfig,
} from "@/lib/ws/socket-heartbeat";

const REPORT_UNREACHABLE_AFTER_ATTEMPTS = 5;
const REPLACED_CLOSE_CODE = 1000;

export type SocketConnectionStatus = "connecting" | "open" | "reconnecting" | "replaced";

type OutgoingMessage = ClientMessage | AudienceClientMessage;

export type SocketReconnect = {
    url: string;
    handshake: OutgoingMessage;
};

export type SocketConnectionConfig = {
    url: string;
    /** Lu à chaque (re)connexion : la cible de reconnexion peut changer pendant la vie du socket. */
    getReconnect: () => SocketReconnect | undefined;
    /** Ouvre `getReconnect()` dès la première connexion : le token initial de `url` est consommé. */
    startWithReconnect: boolean;
    heartbeat: HeartbeatConfig;
    reconnectBaseDelayMs: number;
    reconnectMaxDelayMs: number;
};

export type SocketConnectionCallbacks = {
    onStatus: (status: SocketConnectionStatus) => void;
    onLatency: (latencyMs: number) => void;
    onClockOffset: (offsetMs: number) => void;
    /** `null` hors attente de reconnexion. */
    onRetryIn: (retryInMs: number | null) => void;
    onMessage: (message: ServerMessage) => void;
};

export type SocketConnection = {
    /** Retourne `false` si la connexion n'est pas ouverte. */
    send: (message: OutgoingMessage) => boolean;
    retryNow: () => void;
    dispose: () => void;
};

export function openSocketConnection(
    config: SocketConnectionConfig,
    callbacks: SocketConnectionCallbacks,
): SocketConnection {
    let disposed = false;
    let attempt = 0;
    let initialUrlUsed = config.startWithReconnect;
    let socket: WebSocket | null = null;
    let stopHeartbeat = () => {};
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    const countdown = createRetryCountdown(callbacks.onRetryIn);
    const clockSync = createClockSync(CLOCK_SYNC_SAMPLE_COUNT);

    const connect = () => {
        clearTimeout(reconnectTimer);
        countdown.stop();
        stopHeartbeat();

        const previous = socket;
        if (previous) {
            previous.onopen = null;
            previous.onmessage = null;
            previous.onclose = null;
            previous.close();
        }

        const reconnect = initialUrlUsed ? config.getReconnect() : undefined;
        initialUrlUsed = true;
        const ws = new WebSocket(reconnect?.url ?? config.url);
        socket = ws;

        const handleClose = (event?: CloseEvent) => {
            stopHeartbeat();
            if (socket === ws) socket = null;
            if (disposed) return;
            if (event?.code === REPLACED_CLOSE_CODE) {
                callbacks.onStatus("replaced");
                return;
            }
            callbacks.onStatus("reconnecting");
            const delayMs = reconnectDelayMs(
                attempt,
                config.reconnectBaseDelayMs,
                config.reconnectMaxDelayMs,
            );
            attempt += 1;
            if (attempt === REPORT_UNREACHABLE_AFTER_ATTEMPTS) {
                errorReporter.warn("WebSocket server unreachable", { attempts: String(attempt) });
            }
            countdown.start(delayMs);
            reconnectTimer = setTimeout(connect, delayMs);
        };

        const heartbeat = createHeartbeat(ws, config.heartbeat, clockSync, {
            onTimeout: () => {
                ws.onclose = null;
                ws.onmessage = null;
                ws.close();
                handleClose();
            },
            onLatency: callbacks.onLatency,
            onClockOffset: callbacks.onClockOffset,
        });
        stopHeartbeat = heartbeat.stop;

        ws.onopen = () => {
            attempt = 0;
            if (reconnect) ws.send(JSON.stringify(reconnect.handshake));
            callbacks.onStatus("open");
            heartbeat.start();
        };

        ws.onmessage = (event) => {
            const message = parseServerMessage(event.data);
            if (!message) {
                errorReporter.warn("Invalid WebSocket message from server");
                return;
            }
            if (message.type === "pong") heartbeat.handlePong(message.payload.serverTs);
            callbacks.onMessage(message);
        };

        ws.onclose = handleClose;
    };

    callbacks.onStatus("connecting");
    // Démarrage différé : en dev, StrictMode monte/nettoie/remonte l'effet une fois pour
    // tester le cleanup. Une connexion immédiate enverrait la requête d'upgrade (avec le
    // token, à usage unique côté back) avant que ce premier montage ne soit annulé.
    const startTimer = setTimeout(connect, 0);

    return {
        send(message) {
            if (!socket || socket.readyState !== WebSocket.OPEN) return false;
            socket.send(JSON.stringify(message));
            // Le serveur ferme alors avec le même code que pour une session ouverte ailleurs.
            if (message.type === "leave") disposed = true;
            return true;
        },
        retryNow() {
            if (disposed) return;
            attempt = 0;
            connect();
        },
        dispose() {
            disposed = true;
            clearTimeout(startTimer);
            clearTimeout(reconnectTimer);
            countdown.stop();
            stopHeartbeat();
            socket?.close();
            socket = null;
        },
    };
}
