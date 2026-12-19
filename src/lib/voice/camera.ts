/** 480p et 15 images/s : imposés dès la capture, donc jamais plus à l'envoi. */
const CAMERA_LIMITS: MediaTrackConstraints = {
    width: { ideal: 640, max: 854 },
    height: { ideal: 480, max: 480 },
    frameRate: { ideal: 15, max: 15 },
};

export const CAMERA_DISCONNECTED_MESSAGE = "Ta caméra s'est déconnectée.";
const CAMERA_UNAVAILABLE_MESSAGE = "Impossible d'ouvrir la caméra. La partie continue sans elle.";

const CAMERA_ERROR_MESSAGES: Record<string, string> = {
    NotAllowedError:
        "Accès à la caméra refusé. La partie continue sans elle, tu peux l'autoriser dans les réglages du navigateur.",
    NotFoundError: "Aucune caméra détectée.",
    NotReadableError: "Ta caméra est déjà utilisée par une autre application.",
};

export const cameraErrorMessage = (error: unknown) =>
    (error instanceof DOMException && CAMERA_ERROR_MESSAGES[error.name]) ||
    CAMERA_UNAVAILABLE_MESSAGE;

export const openCamera = (deviceId?: string) =>
    navigator.mediaDevices.getUserMedia({
        video: {
            ...CAMERA_LIMITS,
            ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: "user" }),
        },
    });

export const listCameras = async () =>
    (await navigator.mediaDevices.enumerateDevices()).filter(({ kind }) => kind === "videoinput");

export const stopCamera = (stream: MediaStream | null) => {
    for (const track of stream?.getTracks() ?? []) track.stop();
};
