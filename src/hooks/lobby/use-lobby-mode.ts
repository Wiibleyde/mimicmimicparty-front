import { useState } from "react";
import { DEFAULT_GAME_MODE } from "@/lib/lobby/game-modes";
import type { ClientMessage, GameModeId, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyMode(
    send: (message: ClientMessage) => boolean,
    onSelect: (mode: GameModeId) => void = () => {},
) {
    const [mode, setMode] = useState<GameModeId>(DEFAULT_GAME_MODE);

    const select = (next: GameModeId) => {
        if (next === mode) return;
        if (!send({ type: "update_settings", payload: { mode: next } })) return;
        setMode(next);
        onSelect(next);
    };

    return {
        mode,
        select,
        applySettings: (settings: RoomSettings) => setMode(settings.mode),
    };
}
