import { useState } from "react";
import type { MicrophoneStatus } from "@/hooks/mic/use-microphone";
import { DEFAULT_PLAYER_COLOR, type PlayerColorId } from "@/lib/player-colors";

export const useEntryProfile = () => {
    const [pseudo, setPseudo] = useState("");
    const [color, setColor] = useState<PlayerColorId>(DEFAULT_PLAYER_COLOR);
    const [micStatus, setMicStatus] = useState<MicrophoneStatus>("idle");

    return {
        pseudo,
        setPseudo,
        trimmedPseudo: pseudo.trim(),
        color,
        setColor,
        setMicStatus,
        micTested: micStatus === "granted",
    };
};
