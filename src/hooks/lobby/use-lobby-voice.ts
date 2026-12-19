import { useState } from "react";
import type { VoiceState } from "@/lib/ws/protocol";

export function useLobbyVoice() {
    /** `null` tant que le serveur n'a pas annoncé de chat vocal. */
    const [open, setOpen] = useState<boolean | null>(null);

    return {
        open,
        applyState: (state: VoiceState) => setOpen(state.open),
    };
}
