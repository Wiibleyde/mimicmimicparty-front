import { useState } from "react";
import type { ClientMessage, GameModeId, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyMode(send: (message: ClientMessage) => boolean) {
    const [mode, setMode] = useState<GameModeId>("classic");

    const select = (next: GameModeId) => {
        if (next !== mode && send({ type: "update_settings", payload: { mode: next } })) {
            setMode(next);
        }
    };

    return {
        mode,
        select,
        applySettings: (settings: RoomSettings) => setMode(settings.mode),
    };
}
