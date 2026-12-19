import { vi } from "vitest";

type Handler = (...args: unknown[]) => void;

/** Remplace `Room` de livekit-client : `vi.mock("livekit-client", () => import("@/test/fake-livekit"))`. */
export class Room {
    static last: Room;
    static connectError: Error | null = null;
    static pendingConnect: Promise<void> | null = null;

    readonly handlers = new Map<string, Handler>();
    readonly remoteParticipants = new Map<string, ReturnType<typeof fakeParticipant>>();
    readonly localParticipant = {
        permissions: { canPublish: false },
        publishTrack: vi.fn(async (_track: MediaStreamTrack) => {}),
        unpublishTrack: vi.fn(async (_track: MediaStreamTrack) => {}),
    };
    canPlaybackAudio = true;
    readonly connect = vi.fn(async (_url: string, _token: string) => {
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

    /** Droit de parler donné ou retiré par le serveur. */
    allow(canPublish: boolean) {
        this.localParticipant.permissions = { canPublish };
        this.emit("participantPermissionsChanged");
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
};

export const Track = { Kind: { Audio: "audio" }, Source: { Microphone: "microphone" } };
