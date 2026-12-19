import { useState } from "react";
import type { ClientMessage, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyWheel(send: (message: ClientMessage) => boolean) {
    const [enabled, setEnabled] = useState(false);

    return {
        enabled,
        toggle: (next: boolean) => {
            if (send({ type: "update_settings", payload: { wheel: next } })) setEnabled(next);
        },
        // Un back antérieur n'envoie pas `wheel` : sa roue tourne toujours.
        applySettings: (settings: Partial<RoomSettings>) => setEnabled(settings.wheel ?? true),
    };
}
