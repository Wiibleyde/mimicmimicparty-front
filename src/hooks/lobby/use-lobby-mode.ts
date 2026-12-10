import { useRef, useState } from "react";
import { DEFAULT_GAME_MODE } from "@/lib/lobby/game-modes";
import type { ClientMessage, ErrorCode, GameModeId, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyMode(
    send: (message: ClientMessage) => boolean,
    onSelect: (mode: GameModeId) => void = () => {},
) {
    const [mode, setMode] = useState<GameModeId>(DEFAULT_GAME_MODE);
    const roomMode = useRef<GameModeId>(DEFAULT_GAME_MODE);

    const select = (next: GameModeId) => {
        if (next === mode) return;
        if (!send({ type: "update_settings", payload: { mode: next } })) return;
        setMode(next);
        onSelect(next);
    };

    const applySettings = (settings: RoomSettings) => {
        roomMode.current = settings.mode;
        setMode(settings.mode);
    };

    const handleRefusal = (code: ErrorCode) => {
        if (code !== "MODE_UNAVAILABLE") return false;
        setMode(roomMode.current);
        return true;
    };

    return { mode, select, applySettings, handleRefusal };
}
