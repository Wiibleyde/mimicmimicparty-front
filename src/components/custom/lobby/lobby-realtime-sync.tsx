import { useEffect } from "react";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import { useWebSocket } from "@/hooks/realtime/use-web-socket";
import type { ServerMessage } from "@/lib/ws/protocol";
import { WS_URL } from "@/lib/ws/url";

type LobbyRealtimeSyncProps = {
    roomCode: string;
    token: string;
    sessionToken: string;
    tokenConsumed: boolean;
    ready: boolean;
    onMessage: (message: ServerMessage) => void;
    onConnectionChange: (connection: LobbyConnection) => void;
};

const LobbyRealtimeSync = ({
    roomCode,
    token,
    sessionToken,
    tokenConsumed,
    ready,
    onMessage,
    onConnectionChange,
}: LobbyRealtimeSyncProps) => {
    const { status, retryInMs, retryNow, send, serverNow } = useWebSocket(
        `${WS_URL}?token=${token}`,
        {
            onMessage,
            startWithReconnect: tokenConsumed,
            reconnect: {
                url: `${WS_URL}?rejoin`,
                handshake: {
                    type: "rejoin",
                    payload: { code: roomCode, sessionToken },
                },
            },
        },
    );

    useEffect(() => {
        onConnectionChange({ status, retryInMs, retryNow, send, serverNow });
    }, [status, retryInMs, retryNow, send, serverNow, onConnectionChange]);

    useEffect(() => {
        if (status === "open") send({ type: "lobby_ready", payload: { ready } });
    }, [status, ready, send]);

    return null;
};

export default LobbyRealtimeSync;
