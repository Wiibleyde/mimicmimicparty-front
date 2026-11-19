import { useCallback, useState } from "react";
import { unlockAudio } from "@/lib/audio/unlock-audio";
import { getStoredReady, setStoredReady } from "@/lib/lobby/ready-storage";

export function useLobbyReady(roomCode: string, selfId: string) {
    const [ready, setReady] = useState(() => getStoredReady(roomCode, selfId));

    const toggleReady = () => {
        unlockAudio();
        const next = !ready;
        setReady(next);
        setStoredReady(roomCode, selfId, next);
    };

    const resetReady = useCallback(() => {
        setReady(false);
        setStoredReady(roomCode, selfId, false);
    }, [roomCode, selfId]);

    return { ready, toggleReady, resetReady };
}
