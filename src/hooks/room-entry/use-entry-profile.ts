import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import type { MicrophoneStatus } from "@/hooks/mic/use-microphone";
import { DEFAULT_PLAYER_COLOR, type PlayerColorId } from "@/lib/player-colors";

export const useEntryProfile = () => {
    const { account } = useAuth();
    const [typedPseudo, setPseudo] = useState("");
    const pseudo = account?.pseudo ?? typedPseudo;
    const [color, setColor] = useState<PlayerColorId>(DEFAULT_PLAYER_COLOR);
    const [micStatus, setMicStatus] = useState<MicrophoneStatus>("idle");

    return {
        pseudo,
        pseudoLocked: account !== null,
        setPseudo,
        trimmedPseudo: pseudo.trim(),
        color,
        setColor,
        setMicStatus,
        micTested: micStatus === "granted",
    };
};
