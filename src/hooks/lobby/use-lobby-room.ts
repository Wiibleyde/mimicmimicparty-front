import { useCallback, useRef, useState } from "react";
import { useToastManager } from "@/components/ui/toast";
import { playerConnectionToastTitle } from "@/lib/lobby/player-status";
import type { RoomState } from "@/lib/lobby/room-state";

const PLAYER_CONNECTION_TOAST_MS = 4000;

export function useLobbyRoom(selfId: string | undefined) {
    const { add: addToast } = useToastManager();
    const [roomState, setRoomState] = useState<RoomState | null>(null);
    const roomStateRef = useRef<RoomState | null>(null);

    const applyPlayersUpdated = useCallback((next: RoomState) => {
        roomStateRef.current = next;
        setRoomState(next);
    }, []);

    const announcePlayerConnection = useCallback(
        (type: "player_disconnected" | "player_reconnected", playerId: string) => {
            const title = playerConnectionToastTitle(
                type,
                playerId,
                roomStateRef.current?.players ?? [],
                selfId,
            );
            if (title) addToast({ title, timeout: PLAYER_CONNECTION_TOAST_MS });
        },
        [addToast, selfId],
    );

    return { roomState, applyPlayersUpdated, announcePlayerConnection };
}
