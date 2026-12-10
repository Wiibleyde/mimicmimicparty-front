import { errorReporter } from "@/lib/sentry";
import { type AccountServerMessage, parseAccountServerMessage } from "@/lib/ws/protocol";
import { reconnectDelayMs } from "@/lib/ws/reconnect-backoff";

const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30_000;

export type AccountSocketConnection = { dispose: () => void };

export function openAccountSocketConnection(
    url: string,
    onMessage: (message: AccountServerMessage) => void,
): AccountSocketConnection {
    let disposed = false;
    let attempt = 0;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const connect = () => {
        const ws = new WebSocket(url);
        socket = ws;

        ws.onopen = () => {
            attempt = 0;
        };

        ws.onmessage = (event) => {
            const message = parseAccountServerMessage(event.data);
            if (message) onMessage(message);
            else errorReporter.warn("Invalid account WebSocket message from server");
        };

        ws.onclose = () => {
            if (socket === ws) socket = null;
            if (disposed) return;
            const delayMs = reconnectDelayMs(
                attempt,
                RECONNECT_BASE_DELAY_MS,
                RECONNECT_MAX_DELAY_MS,
            );
            attempt += 1;
            reconnectTimer = setTimeout(connect, delayMs);
        };
    };

    // Démarrage différé : StrictMode monte/nettoie/remonte l'effet en dev, une connexion
    // immédiate serait ouverte puis fermée aussitôt.
    const startTimer = setTimeout(connect, 0);

    return {
        dispose() {
            disposed = true;
            clearTimeout(startTimer);
            clearTimeout(reconnectTimer);
            if (socket) {
                socket.onclose = null;
                socket.onmessage = null;
                socket.close();
            }
            socket = null;
        },
    };
}
