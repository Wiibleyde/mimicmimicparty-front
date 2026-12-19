import { useState } from "react";
import { useLobbyGame } from "@/hooks/lobby/use-lobby-game";
import { useWebSocket } from "@/hooks/realtime/use-web-socket";
import { DEFAULT_GAME_MODE } from "@/lib/lobby/game-modes";
import type { RoomState } from "@/lib/lobby/room-state";
import type { AudienceClientMessage, ServerMessage } from "@/lib/ws/protocol";
import { AUDIENCE_WS_URL } from "@/lib/ws/url";

/** Suit une salle sans y jouer. `onRefused` : jeton refusé ou salle fermée, la connexion est inutile. */
export function useAudience(handshake: AudienceClientMessage, onRefused: () => void) {
    const [roomState, setRoomState] = useState<RoomState | null>(null);
    const [mode, setMode] = useState(DEFAULT_GAME_MODE);
    const [spectatorCount, setSpectatorCount] = useState(0);
    const { game, standings, applyPhaseChange, applyLeaderboard } = useLobbyGame();

    const handleMessage = (message: ServerMessage) => {
        switch (message.type) {
            case "players_updated":
                setRoomState(message.payload);
                break;
            case "settings_updated":
                setMode(message.payload.mode);
                break;
            case "spectators_updated":
                setSpectatorCount(message.payload.count);
                break;
            case "phase_changed":
                applyPhaseChange(message.payload);
                break;
            case "leaderboard":
                applyLeaderboard(message.payload.entries);
                break;
            case "error":
                if (message.payload.code === "INVALID_SESSION") onRefused();
                break;
        }
    };

    const connection = useWebSocket(AUDIENCE_WS_URL, {
        onMessage: handleMessage,
        startWithReconnect: true,
        reconnect: { url: AUDIENCE_WS_URL, handshake },
    });

    return {
        connection,
        roomState,
        watchable: mode === "public_vote",
        spectatorCount,
        game,
        standings,
    };
}
