import { useEffect, useState } from "react";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import { getLobbySession, storeHiddenCameras } from "@/lib/lobby/session";
import type { VoiceConnection } from "@/lib/voice/voice-connection";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { useCamera } from "./use-camera";

type UseVoiceCameraInput = {
    roomCode: string;
    /** `null` hors du chat vocal : la caméra y est toujours éteinte. */
    connection: VoiceConnection | null;
    /** Joueur dont la caméra peut être montrée, annoncé par le back. */
    cameraPlayerId: string | null;
    self: RoomPlayer | undefined;
    send: LobbyConnection["send"];
};

export function useVoiceCamera({
    roomCode,
    connection,
    cameraPlayerId,
    self,
    send,
}: UseVoiceCameraInput) {
    const { stream, devices, starting, errorMessage, start, stop } = useCamera();
    const [hiddenIds, setHiddenIds] = useState(
        () => getLobbySession(roomCode)?.hiddenCameraIds ?? [],
    );
    const on = stream !== null;

    useEffect(() => {
        if (!connection) stop();
    }, [connection, stop]);

    useEffect(() => connection?.setCamera(stream), [connection, stream]);

    useEffect(() => connection?.setHiddenCameras(hiddenIds), [connection, hiddenIds]);

    useEffect(() => connection?.setCameraTurn(cameraPlayerId), [connection, cameraPlayerId]);

    // `self` est renouvelé à chaque `players_updated` : un état perdu pendant une coupure est renvoyé.
    useEffect(() => {
        if (self && Boolean(self.cameraOn) !== on) send({ type: "set_camera", payload: { on } });
    }, [self, on, send]);

    const setHidden = (playerId: string, hidden: boolean) => {
        const others = hiddenIds.filter((id) => id !== playerId);
        const next = hidden ? [...others, playerId] : others;
        setHiddenIds(next);
        storeHiddenCameras(roomCode, next);
    };

    return {
        stream,
        devices,
        starting,
        errorMessage,
        cameraPlayerId,
        hiddenIds,
        start,
        stop,
        setHidden,
    };
}
