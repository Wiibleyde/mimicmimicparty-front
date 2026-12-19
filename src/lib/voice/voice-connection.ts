import type { RemoteParticipant, RemoteTrack } from "livekit-client";
import { createTrackPublisher } from "./track-publisher";

export type RemoteCamera = { playerId: string; track: RemoteTrack };

type VoiceEvents = {
    onSpeakingChange: (playerIds: string[]) => void;
    /** Le navigateur attend un clic pour jouer le son des autres. */
    onPlaybackBlocked: (blocked: boolean) => void;
    onPublishFailed: () => void;
    /** Image reçue du joueur dont c'est le tour, `null` quand elle s'arrête. */
    onRemoteCamera: (camera: RemoteCamera | null) => void;
    /** Débit insuffisant : plus aucune vidéo envoyée ni reçue pendant ce tour. */
    onCameraPaused: (paused: boolean) => void;
    onCameraFailed: () => void;
    /** Connexion perdue pour de bon, ou retiré du vocal par le serveur. */
    onLost: () => void;
};

export type VoiceConnection = Awaited<ReturnType<typeof connectVoice>>;

/** Numéros de `TrackSource` dans le protocole LiveKit, que `livekit-client` n'exporte pas. */
const CAMERA_PERMISSION = 1;
const MICROPHONE_PERMISSION = 2;

const CAMERA_FRAME_RATE = 15;
const CAMERA_BITRATE = 500_000;
const CAMERA_LOW_LAYER = { width: 320, height: 240, bitrate: 120_000 };

/**
 * Connexion au salon vocal. Le micro publié est un clone de la piste du jeu : un seul `getUserMedia`,
 * et l'arrêter ne touche pas à la prise. Il n'existe que quand la parole est ouverte.
 */
export async function connectVoice(url: string, token: string, events: VoiceEvents) {
    const { ConnectionQuality, Room, RoomEvent, Track, VideoPreset } = await import(
        "livekit-client"
    );
    const room = new Room({ adaptiveStream: true, dynacast: true });
    const volumes = new Map<string, number>();
    const players = new Map<RemoteTrack, HTMLMediaElement>();
    let open = false;
    let microphone: MediaStreamTrack | null = null;
    let camera: MediaStreamTrack | null = null;
    let cameraPlayerId: string | null = null;
    let cameraPaused = false;
    let hiddenCameraIds: readonly string[] = [];
    let remoteCamera: RemoteCamera | null = null;
    let connected = false;
    let closed = false;

    const applyPlayback = (participant: RemoteParticipant) => {
        const volume = volumes.get(participant.identity) ?? 1;
        participant.setVolume(volume);
        for (const { track } of participant.audioTrackPublications.values()) {
            // `muted` en plus du volume : iOS ignore le volume d'un élément audio.
            for (const element of track?.attachedElements ?? []) {
                element.muted = !open || volume === 0;
            }
        }
    };

    const microphonePublisher = createTrackPublisher({
        room,
        options: { source: Track.Source.Microphone },
        permission: MICROPHONE_PERMISSION,
        wanted: () => (open && !closed ? microphone : null),
        onFailed: events.onPublishFailed,
    });

    const cameraPublisher = createTrackPublisher({
        room,
        options: {
            source: Track.Source.Camera,
            simulcast: true,
            videoEncoding: { maxBitrate: CAMERA_BITRATE, maxFramerate: CAMERA_FRAME_RATE },
            videoSimulcastLayers: [
                new VideoPreset(
                    CAMERA_LOW_LAYER.width,
                    CAMERA_LOW_LAYER.height,
                    CAMERA_LOW_LAYER.bitrate,
                    CAMERA_FRAME_RATE,
                ),
            ],
        },
        permission: CAMERA_PERMISSION,
        wanted: () =>
            !closed && !cameraPaused && cameraPlayerId === room.localParticipant.identity
                ? camera
                : null,
        onFailed: events.onCameraFailed,
    });

    const syncPublishers = () => {
        microphonePublisher.sync();
        cameraPublisher.sync();
    };

    /** Les micros de tous, et la caméra du seul joueur dont c'est le tour. */
    const syncSubscriptions = () => {
        for (const { identity, trackPublications } of room.remoteParticipants.values()) {
            const cameraWanted =
                identity === cameraPlayerId && !cameraPaused && !hiddenCameraIds.includes(identity);
            for (const publication of trackPublications.values()) {
                const { kind, source } = publication;
                const wanted =
                    (kind === Track.Kind.Audio && source === Track.Source.Microphone) ||
                    (kind === Track.Kind.Video && source === Track.Source.Camera && cameraWanted);
                if (publication.isDesired !== wanted) publication.setSubscribed(wanted);
            }
        }
    };

    const syncCamera = () => {
        cameraPublisher.sync();
        syncSubscriptions();
    };

    const bandwidthTooLow = () =>
        room.localParticipant.connectionQuality === ConnectionQuality.Poor ||
        room.localParticipant.connectionQuality === ConnectionQuality.Lost;

    const setCameraPaused = (paused: boolean) => {
        if (paused === cameraPaused) return;
        cameraPaused = paused;
        events.onCameraPaused(paused);
    };

    room.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
        if (track.kind === Track.Kind.Video) {
            remoteCamera = { playerId: participant.identity, track };
            events.onRemoteCamera(remoteCamera);
            return;
        }
        const player = track.attach();
        players.set(track, player);
        document.body.append(player);
        applyPlayback(participant);
    })
        .on(RoomEvent.TrackUnsubscribed, (track) => {
            // LiveKit a déjà détaché la piste : `track.detach()` ne rendrait plus l'élément.
            players.get(track)?.remove();
            players.delete(track);
            if (remoteCamera?.track !== track) return;
            remoteCamera = null;
            events.onRemoteCamera(null);
        })
        .on(RoomEvent.TrackPublished, syncSubscriptions)
        .on(RoomEvent.ParticipantConnected, syncSubscriptions)
        .on(RoomEvent.Reconnected, syncSubscriptions)
        .on(RoomEvent.ConnectionQualityChanged, () => {
            if (!cameraPlayerId || !bandwidthTooLow()) return;
            setCameraPaused(true);
            syncCamera();
        })
        .on(RoomEvent.ParticipantPermissionsChanged, syncPublishers)
        .on(RoomEvent.LocalTrackUnpublished, (publication) => {
            microphonePublisher.handleUnpublished(publication);
            cameraPublisher.handleUnpublished(publication);
        })
        .on(RoomEvent.ActiveSpeakersChanged, (speakers) =>
            events.onSpeakingChange(speakers.map(({ identity }) => identity)),
        )
        .on(RoomEvent.AudioPlaybackStatusChanged, () =>
            events.onPlaybackBlocked(!room.canPlaybackAudio),
        )
        .on(RoomEvent.Disconnected, () => {
            microphonePublisher.stop();
            cameraPublisher.stop();
            if (connected && !closed) events.onLost();
            closed = true;
        });

    await room.connect(url, token, { autoSubscribe: false });
    connected = true;
    syncSubscriptions();

    return {
        setOpen(next: boolean) {
            open = next;
            room.remoteParticipants.forEach(applyPlayback);
            microphonePublisher.sync();
        },
        /** `null` : micro coupé. */
        setMicrophone(stream: MediaStream | null) {
            microphone = stream?.getAudioTracks()[0] ?? null;
            microphonePublisher.sync();
        },
        /** `null` : caméra coupée. */
        setCamera(stream: MediaStream | null) {
            camera = stream?.getVideoTracks()[0] ?? null;
            cameraPublisher.sync();
        },
        /** Seul joueur dont la caméra est envoyée et reçue, `null` hors d'un tour. */
        setCameraTurn(playerId: string | null) {
            if (playerId === cameraPlayerId) return;
            cameraPlayerId = playerId;
            setCameraPaused(playerId !== null && bandwidthTooLow());
            syncCamera();
        },
        setHiddenCameras(playerIds: readonly string[]) {
            hiddenCameraIds = playerIds;
            syncSubscriptions();
        },
        /** De 0 (muet) à 1. */
        setVolume(playerId: string, volume: number) {
            volumes.set(playerId, volume);
            const participant = room.remoteParticipants.get(playerId);
            if (participant) applyPlayback(participant);
        },
        resumePlayback: () => room.startAudio(),
        close() {
            closed = true;
            microphonePublisher.stop();
            cameraPublisher.stop();
            void room.disconnect();
        },
    };
}
