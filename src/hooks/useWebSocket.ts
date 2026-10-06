import { useCallback, useEffect, useRef, useState } from "react";
import { type ClientMessage, parseServerMessage, type ServerMessage } from "../lib/ws/protocol";

export type ConnectionStatus = "connecting" | "open" | "reconnecting";

export type UseWebSocketOptions = {
  onMessage?: (message: ServerMessage) => void;
  /** Intervalle entre deux pings applicatifs (ms). */
  heartbeatInterval?: number;
  /** Délai max d'attente d'un pong avant de considérer la connexion morte (ms). */
  heartbeatTimeout?: number;
  /** Délai de reconnexion initial, doublé à chaque échec (ms). */
  reconnectBaseDelay?: number;
  /** Délai de reconnexion maximal (ms). */
  reconnectMaxDelay?: number;
};

export type UseWebSocketResult = {
  status: ConnectionStatus;
  /** Latence mesurée au dernier ping/pong (ms). */
  latency: number | null;
  /** Envoie un message. Retourne `false` si la connexion n'est pas ouverte. */
  send: (message: ClientMessage) => boolean;
};

export function useWebSocket(url: string, options: UseWebSocketOptions = {}): UseWebSocketResult {
  const {
    heartbeatInterval = 10_000,
    heartbeatTimeout = 5_000,
    reconnectBaseDelay = 500,
    reconnectMaxDelay = 30_000,
  } = options;

  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [latency, setLatency] = useState<number | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  // Le callback le plus récent, sans relancer la connexion à chaque rendu.
  const onMessageRef = useRef(options.onMessage);
  useEffect(() => {
    onMessageRef.current = options.onMessage;
  });

  useEffect(() => {
    let disposed = false;
    let attempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
    let pongTimer: ReturnType<typeof setTimeout> | undefined;

    const stopHeartbeat = () => {
      clearInterval(heartbeatTimer);
      clearTimeout(pongTimer);
      pongTimer = undefined;
    };

    const connect = () => {
      const ws = new WebSocket(url);
      socketRef.current = ws;

      const sendPing = () => {
        if (ws.readyState !== WebSocket.OPEN || pongTimer) return;
        ws.send(JSON.stringify({ type: "ping", payload: { ts: Date.now() } }));
        // Pas de pong à temps : connexion considérée morte. On n'attend pas la fin du
        // handshake de fermeture (qui peut traîner sur un réseau coupé) pour se reconnecter.
        pongTimer = setTimeout(() => {
          ws.onclose = null;
          ws.onmessage = null;
          ws.close();
          handleClose();
        }, heartbeatTimeout);
      };

      ws.onopen = () => {
        attempt = 0;
        setStatus("open");
        sendPing();
        heartbeatTimer = setInterval(sendPing, heartbeatInterval);
      };

      ws.onmessage = (event) => {
        const message = parseServerMessage(event.data);
        if (!message) return;
        if (message.type === "pong") {
          clearTimeout(pongTimer);
          pongTimer = undefined;
          setLatency(Date.now() - message.payload.ts);
        }
        onMessageRef.current?.(message);
      };

      const handleClose = () => {
        stopHeartbeat();
        if (socketRef.current === ws) socketRef.current = null;
        if (disposed) return;
        setStatus("reconnecting");
        // Backoff exponentiel avec jitter pour éviter que tous les clients se reconnectent en même temps.
        const delay = Math.min(reconnectMaxDelay, reconnectBaseDelay * 2 ** attempt);
        attempt += 1;
        reconnectTimer = setTimeout(connect, delay / 2 + Math.random() * (delay / 2));
      };

      ws.onclose = handleClose;
    };

    setStatus("connecting");
    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      stopHeartbeat();
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [url, heartbeatInterval, heartbeatTimeout, reconnectBaseDelay, reconnectMaxDelay]);

  const send = useCallback((message: ClientMessage) => {
    const ws = socketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(message));
    return true;
  }, []);

  return { status, latency, send };
}
