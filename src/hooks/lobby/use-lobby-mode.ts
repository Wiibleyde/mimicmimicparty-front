import { useRef, useState } from "react";
import type { ClientMessage, ErrorCode, GameModeId, RoomSettings } from "@/lib/ws/protocol";

const INITIAL_MODE: GameModeId = "classic";

export function useLobbyMode(send: (message: ClientMessage) => boolean) {
    const [mode, setMode] = useState<GameModeId>(INITIAL_MODE);
    const roomMode = useRef<GameModeId>(INITIAL_MODE);

    const select = (next: GameModeId) => {
        if (next !== mode && send({ type: "update_settings", payload: { mode: next } })) {
            setMode(next);
        }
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
