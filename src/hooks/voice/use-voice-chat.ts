import { useCallback, useEffect, useRef, useState } from "react";
import { useMicrophone } from "@/hooks/mic/use-microphone";
import { fetchVoiceToken } from "@/lib/api/voice";
import {
    connectVoice,
    type RemoteCamera,
    type VoiceConnection,
} from "@/lib/voice/voice-connection";

type VoiceStatus = "idle" | "connecting" | "connected";

type UseVoiceChatInput = {
    roomCode: string;
    sessionToken: string | undefined;
    /** Chat vocal configuré et pas désactivé par l'hôte. */
    available: boolean;
    /** La parole est ouverte dans la phase en cours. */
    open: boolean;
};

const LOST_MESSAGE = "Chat vocal interrompu. La partie continue, tu peux le rejoindre à nouveau.";
const PUBLISH_FAILED_MESSAGE = "Ton micro n'a pas pu être envoyé au chat vocal.";
const CAMERA_FAILED_MESSAGE = "Ta caméra n'a pas pu être envoyée aux autres joueurs.";
const CONNECT_FAILED_MESSAGE = "Le chat vocal ne répond pas. La partie continue sans lui.";

export function useVoiceChat({ roomCode, sessionToken, available, open }: UseVoiceChatInput) {
    const [status, setStatus] = useState<VoiceStatus>("idle");
    const [connection, setConnection] = useState<VoiceConnection | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [micOn, setMicOn] = useState(false);
    const [speakingIds, setSpeakingIds] = useState<string[]>([]);
    const [playbackBlocked, setPlaybackBlocked] = useState(false);
    const [remoteCamera, setRemoteCamera] = useState<RemoteCamera | null>(null);
    const [cameraPaused, setCameraPaused] = useState(false);
    const [volumes, setVolumes] = useState<Record<string, number>>({});
    const { stream, status: micStatus, errorMessage: micError, request } = useMicrophone();
    /** Change à chaque connexion ou départ : une réponse arrivée trop tard est ignorée. */
    const attempt = useRef(0);

    const reset = useCallback((message: string | null = null) => {
        attempt.current += 1;
        setConnection(null);
        setStatus("idle");
        setMicOn(false);
        setSpeakingIds([]);
        setPlaybackBlocked(false);
        setRemoteCamera(null);
        setCameraPaused(false);
        setErrorMessage(message);
    }, []);

    const join = async () => {
        if (!sessionToken || status !== "idle") return;
        reset();
        setStatus("connecting");
        const current = attempt.current;
        const ifCurrent =
            <Args extends unknown[]>(handler: (...args: Args) => void) =>
            (...args: Args) => {
                if (attempt.current === current) handler(...args);
            };
        const fail = ifCurrent(reset);
        let access: Awaited<ReturnType<typeof fetchVoiceToken>>;
        try {
            access = await fetchVoiceToken(roomCode, sessionToken);
        } catch (error) {
            return fail((error as Error).message);
        }
        if (attempt.current !== current) return;
        try {
            const connected = await connectVoice(access.url, access.token, {
                onSpeakingChange: ifCurrent(setSpeakingIds),
                onPlaybackBlocked: ifCurrent(setPlaybackBlocked),
                onPublishFailed: ifCurrent(() => {
                    setMicOn(false);
                    setErrorMessage(PUBLISH_FAILED_MESSAGE);
                }),
                onRemoteCamera: ifCurrent(setRemoteCamera),
                onCameraPaused: ifCurrent(setCameraPaused),
                onCameraFailed: ifCurrent(() => setErrorMessage(CAMERA_FAILED_MESSAGE)),
                onLost: ifCurrent(() => reset(LOST_MESSAGE)),
            });
            if (attempt.current !== current) return connected.close();
            setConnection(connected);
            setStatus("connected");
        } catch {
            fail(CONNECT_FAILED_MESSAGE);
        }
    };

    useEffect(() => () => connection?.close(), [connection]);

    useEffect(() => {
        if (!available) reset();
        return () => {
            attempt.current += 1;
        };
    }, [available, reset]);

    useEffect(() => connection?.setOpen(open), [connection, open]);

    useEffect(() => connection?.setMicrophone(micOn ? stream : null), [connection, micOn, stream]);

    useEffect(() => {
        for (const [playerId, volume] of Object.entries(volumes)) {
            connection?.setVolume(playerId, volume);
        }
    }, [connection, volumes]);

    useEffect(() => {
        if (!micOn || (micStatus !== "denied" && micStatus !== "error")) return;
        setMicOn(false);
        setErrorMessage(micError);
    }, [micOn, micStatus, micError]);

    return {
        status,
        connection,
        errorMessage,
        micOn,
        speakingIds,
        playbackBlocked,
        remoteCamera,
        cameraPaused,
        volumes,
        join,
        leave: () => reset(),
        toggleMic: () => {
            setErrorMessage(null);
            if (!micOn) request();
            setMicOn(!micOn);
        },
        setVolume: (playerId: string, volume: number) =>
            setVolumes((current) => ({ ...current, [playerId]: volume })),
        resumePlayback: () => connection?.resumePlayback(),
    };
}
