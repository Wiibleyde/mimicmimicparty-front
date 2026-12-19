import { vi } from "vitest";

type Handler = (...args: unknown[]) => void;

export const CAMERA_RIGHT = 1;
const MICROPHONE_RIGHT = 2;

/** Remplace `Room` de livekit-client : `vi.mock("livekit-client", () => import("@/test/fake-livekit"))`. */
export class Room {
    static last: Room;
    static connectError: Error | null = null;
    static pendingConnect: Promise<void> | null = null;

    readonly handlers = new Map<string, Handler>();
    readonly remoteParticipants = new Map<string, ReturnType<typeof fakeParticipant>>();
    readonly localParticipant = {
        identity: "p1",
        connectionQuality: "excellent",
        permissions: { canPublish: false, canPublishSources: [] as number[] },
        publishTrack: vi.fn(async (_track: MediaStreamTrack, _options?: unknown) => {}),
        unpublishTrack: vi.fn(async (_track: MediaStreamTrack) => {}),
    };
    canPlaybackAudio = true;
    readonly connect = vi.fn(async (_url: string, _token: string, _options?: unknown) => {
        await Room.pendingConnect;
        if (Room.connectError) throw Room.connectError;
    });
    readonly disconnect = vi.fn(async () => this.emit("disconnected"));
    readonly startAudio = vi.fn(async () => {});

    constructor() {
        Room.last = this;
    }

    on(event: string, handler: Handler) {
        this.handlers.set(event, handler);
        return this;
    }

    emit(event: string, ...args: unknown[]) {
        this.handlers.get(event)?.(...args);
    }

    /** Droit de parler (ou de montrer sa caméra) donné ou retiré par le serveur. */
    allow(canPublish: boolean, canPublishSources = [MICROPHONE_RIGHT]) {
        this.localParticipant.permissions = {
            canPublish,
            canPublishSources: canPublish ? canPublishSources : [],
        };
        this.emit("participantPermissionsChanged");
    }

    changeQuality(quality: string) {
        this.localParticipant.connectionQuality = quality;
        this.emit("connectionQualityChanged");
    }

    /** Un autre joueur envoie sa caméra : reçue seulement une fois l'abonnement demandé. */
    publishCamera(identity: string) {
        const participant = fakeParticipant(identity);
        const track = { kind: "video", attach: vi.fn(), detach: vi.fn() };
        const publication = {
            kind: "video",
            source: "camera",
            isDesired: false,
            setSubscribed: vi.fn((subscribed: boolean) => {
                publication.isDesired = subscribed;
                if (subscribed) this.emit("trackSubscribed", track, publication, participant);
                else this.emit("trackUnsubscribed", track);
            }),
        };
        participant.trackPublications.set("camera", publication);
        this.remoteParticipants.set(identity, participant);
        this.emit("trackPublished");
        return { track, publication };
    }

    /** Un autre joueur ouvre son micro. */
    addSpeaker(identity: string) {
        const participant = fakeParticipant(identity);
        this.remoteParticipants.set(identity, participant);
        this.emit("trackSubscribed", participant.track, {}, participant);
        return participant;
    }
}

const fakeParticipant = (identity: string) => {
    const element = document.createElement("audio");
    const track = {
        kind: "audio",
        attachedElements: [element],
        attach: () => element,
        // Comme LiveKit : la piste est déjà détachée quand `TrackUnsubscribed` arrive.
        detach: () => [],
    };
    return {
        identity,
        element,
        track,
        trackPublications: new Map<string, unknown>(),
        audioTrackPublications: new Map([["t1", { track }]]),
        setVolume: vi.fn(),
    };
};

export const RoomEvent = {
    TrackSubscribed: "trackSubscribed",
    TrackUnsubscribed: "trackUnsubscribed",
    ParticipantPermissionsChanged: "participantPermissionsChanged",
    LocalTrackUnpublished: "localTrackUnpublished",
    ActiveSpeakersChanged: "activeSpeakersChanged",
    AudioPlaybackStatusChanged: "audioPlaybackChanged",
    Disconnected: "disconnected",
    TrackPublished: "trackPublished",
    ParticipantConnected: "participantConnected",
    Reconnected: "reconnected",
    ConnectionQualityChanged: "connectionQualityChanged",
};

export const ConnectionQuality = { Poor: "poor", Lost: "lost" };

export class VideoPreset {
    readonly height: number;
    readonly maxFramerate: number;

    constructor(_width: number, height: number, _maxBitrate: number, maxFramerate: number) {
        this.height = height;
        this.maxFramerate = maxFramerate;
    }
}

export const Track = {
    Kind: { Audio: "audio", Video: "video" },
    Source: { Microphone: "microphone", Camera: "camera" },
};
