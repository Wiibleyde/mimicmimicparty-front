import { useCallback, useEffect, useRef, useState } from "react";
import {
    CAMERA_DISCONNECTED_MESSAGE,
    cameraErrorMessage,
    listCameras,
    openCamera,
    stopCamera,
} from "@/lib/voice/camera";

/** Caméra de l'appareil : éteinte par défaut, ouverte seulement par `start`. */
export function useCamera() {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [starting, setStarting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const opened = useRef<MediaStream | null>(null);
    /** Change à chaque ouverture ou arrêt : une caméra ouverte trop tard est aussitôt éteinte. */
    const attempt = useRef(0);

    const stop = useCallback((message: string | null = null) => {
        attempt.current += 1;
        stopCamera(opened.current);
        opened.current = null;
        setStream(null);
        setStarting(false);
        setErrorMessage(message);
    }, []);

    const start = useCallback(
        async (deviceId?: string) => {
            stop();
            const current = attempt.current;
            setStarting(true);
            try {
                const next = await openCamera(deviceId);
                if (attempt.current !== current) return stopCamera(next);
                next.getVideoTracks()[0]?.addEventListener("ended", () => {
                    if (opened.current === next) stop(CAMERA_DISCONNECTED_MESSAGE);
                });
                opened.current = next;
                setStream(next);
                setStarting(false);
                setDevices(await listCameras());
            } catch (error) {
                if (attempt.current === current) stop(cameraErrorMessage(error));
            }
        },
        [stop],
    );

    useEffect(() => () => stop(), [stop]);

    return { stream, devices, starting, errorMessage, start, stop };
}
