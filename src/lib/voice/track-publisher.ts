import type { LocalTrackPublication, Room, TrackPublishOptions } from "livekit-client";
import { errorReporter } from "@/lib/sentry";

type Published = { source: MediaStreamTrack; clone: MediaStreamTrack };

type TrackPublisherInput = {
    room: Room;
    options: TrackPublishOptions;
    /** Numéro de la source dans les droits LiveKit (`canPublishSources`). */
    permission: number;
    /** Piste à envoyer en ce moment, droits mis à part. */
    wanted: () => MediaStreamTrack | null;
    onFailed: () => void;
};

/**
 * Envoie un clone de la piste tant qu'elle est voulue et autorisée : arrêter l'envoi arrête le clone
 * tout de suite, jamais la piste d'origine.
 */
export function createTrackPublisher({
    room,
    options,
    permission,
    wanted,
    onFailed,
}: TrackPublisherInput) {
    const { localParticipant } = room;
    let published: Published | null = null;
    let settled: Promise<void> = Promise.resolve();

    const sourceToPublish = () => {
        const rights = localParticipant.permissions;
        return rights?.canPublish && rights.canPublishSources.includes(permission)
            ? wanted()
            : null;
    };

    const isStale = ({ source, clone }: Published) =>
        source !== sourceToPublish() || clone.readyState === "ended";

    const reconcile = async () => {
        const stale = published;
        if (stale && isStale(stale)) {
            published = null;
            stale.clone.stop();
            await localParticipant.unpublishTrack(stale.clone);
        }
        const source = sourceToPublish();
        if (!source || published) return;
        const clone = source.clone();
        clone.enabled = true;
        published = { source, clone };
        try {
            await localParticipant.publishTrack(clone, options);
        } catch (error) {
            const interrupted = isStale({ source, clone });
            clone.stop();
            published = null;
            // Refus normal si le droit a été retiré pendant la publication.
            if (interrupted) return;
            errorReporter.capture(error);
            onFailed();
        }
    };

    const sync = () => {
        if (published && isStale(published)) published.clone.stop();
        settled = settled.then(reconcile).catch(errorReporter.capture);
    };

    return {
        sync,
        stop() {
            published?.clone.stop();
            published = null;
        },
        /** LiveKit a retiré la piste : la renvoyer si elle est encore voulue. */
        handleUnpublished(publication: LocalTrackPublication) {
            if (!published || publication.track?.mediaStreamTrack !== published.clone) return;
            published.clone.stop();
            published = null;
            sync();
        },
    };
}
