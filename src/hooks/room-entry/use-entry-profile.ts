import { useState } from "react";
import type { PlayerColorId } from "@/components/custom/color-picker";
import type { MicrophoneStatus } from "@/hooks/mic/use-microphone";

const DEFAULT_COLOR: PlayerColorId = "chart-1";

export const useEntryProfile = () => {
    const [pseudo, setPseudo] = useState("");
    const [color, setColor] = useState<PlayerColorId>(DEFAULT_COLOR);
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
