import { useEffect, useRef, useState } from "react";
import { detectHostChange, type HostChangeNotice } from "@/lib/lobby/host-change";
import type { RoomState } from "@/lib/lobby/room-state";

export function useHostChangeNotice(roomState: RoomState | null) {
    const [notice, setNotice] = useState<HostChangeNotice | null>(null);
    const previousRoomStateRef = useRef<RoomState | null>(null);

    useEffect(() => {
        const change = detectHostChange(previousRoomStateRef.current, roomState);
        previousRoomStateRef.current = roomState;
        if (change) setNotice(change);
    }, [roomState]);

    return { notice, dismiss: () => setNotice(null) };
}
