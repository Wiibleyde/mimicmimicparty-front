import type { RemoteParticipant, RemoteTrack } from "livekit-client";
import { errorReporter } from "@/lib/sentry";

type VoiceEvents = {
    onSpeakingChange: (playerIds: string[]) => void;
    /** Le navigateur attend un clic pour jouer le son des autres. */
    onPlaybackBlocked: (blocked: boolean) => void;
    onPublishFailed: () => void;
    /** Connexion perdue pour de bon, ou retiré du vocal par le serveur. */
    onLost: () => void;
};

type Published = { source: MediaStreamTrack; clone: MediaStreamTrack };

export type VoiceConnection = Awaited<ReturnType<typeof connectVoice>>;

/**
 * Connexion au salon vocal. Le micro publié est un clone de la piste du jeu : un seul `getUserMedia`,
 * et l'arrêter ne touche pas à la prise. Il n'existe que quand la parole est ouverte.
 */
export async function connectVoice(url: string, token: string, events: VoiceEvents) {
    const { Room, RoomEvent, Track } = await import("livekit-client");
    const room = new Room();
    const volumes = new Map<string, number>();
    const players = new Map<RemoteTrack, HTMLMediaElement>();
    let open = false;
    let microphone: MediaStreamTrack | null = null;
    let published: Published | null = null;
    let connected = false;
    let closed = false;
    let settled: Promise<void> = Promise.resolve();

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

    const sourceToPublish = () =>
        open && !closed && room.localParticipant.permissions?.canPublish ? microphone : null;

    const isStale = ({ source, clone }: Published) =>
        source !== sourceToPublish() || clone.readyState === "ended";

    const reconcileMicrophone = async () => {
        const stale = published;
        if (stale && isStale(stale)) {
            published = null;
            stale.clone.stop();
            await room.localParticipant.unpublishTrack(stale.clone);
        }
        const source = sourceToPublish();
        if (!source || published) return;
        const clone = source.clone();
        clone.enabled = true;
        published = { source, clone };
        try {
            await room.localParticipant.publishTrack(clone, { source: Track.Source.Microphone });
        } catch (error) {
            const interrupted = isStale({ source, clone });
            clone.stop();
            published = null;
            // Refus normal si la parole s'est fermée pendant la publication.
            if (interrupted) return;
            errorReporter.capture(error);
            events.onPublishFailed();
        }
    };

    const syncMicrophone = () => {
        if (published && isStale(published)) published.clone.stop();
        settled = settled.then(reconcileMicrophone).catch(errorReporter.capture);
    };

    room.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
        if (track.kind !== Track.Kind.Audio) return;
        const player = track.attach();
        players.set(track, player);
        document.body.append(player);
        applyPlayback(participant);
    })
        .on(RoomEvent.TrackUnsubscribed, (track) => {
            // LiveKit a déjà détaché la piste : `track.detach()` ne rendrait plus l'élément.
            players.get(track)?.remove();
            players.delete(track);
        })
        .on(RoomEvent.ParticipantPermissionsChanged, syncMicrophone)
        .on(RoomEvent.LocalTrackUnpublished, (publication) => {
            if (!published || publication.track?.mediaStreamTrack !== published.clone) return;
            published.clone.stop();
            published = null;
            syncMicrophone();
        })
        .on(RoomEvent.ActiveSpeakersChanged, (speakers) =>
            events.onSpeakingChange(speakers.map(({ identity }) => identity)),
        )
        .on(RoomEvent.AudioPlaybackStatusChanged, () =>
            events.onPlaybackBlocked(!room.canPlaybackAudio),
        )
        .on(RoomEvent.Disconnected, () => {
            published?.clone.stop();
            published = null;
            if (connected && !closed) events.onLost();
            closed = true;
        });

    await room.connect(url, token);
    connected = true;

    return {
        setOpen(next: boolean) {
            open = next;
            room.remoteParticipants.forEach(applyPlayback);
            syncMicrophone();
        },
        /** `null` : micro coupé. */
        setMicrophone(stream: MediaStream | null) {
            microphone = stream?.getAudioTracks()[0] ?? null;
            syncMicrophone();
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
            published?.clone.stop();
            void room.disconnect();
        },
    };
}
