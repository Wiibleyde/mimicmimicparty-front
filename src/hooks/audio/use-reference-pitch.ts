import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { SoundLoadError, type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";
import { errorReporter } from "@/lib/sentry";
import { extractImitationFeatures } from "@/lib/take/imitation-features";
import type { SoundFeatures } from "@/lib/ws/protocol";

const cache = new Map<string, Promise<SoundFeatures | null>>();

function reportFailure(error: unknown) {
    if (error instanceof SoundLoadError) errorReporter.warn(error.message);
    else errorReporter.capture(error);
}

function referencePitch(loader: SoundLoader, soundId: string, soundUrl: string) {
    let features = cache.get(soundId);
    if (!features) {
        features = loader.load(soundId, apiUrl(soundUrl)).then((buffer) =>
            extractImitationFeatures({
                samples: buffer.getChannelData(0),
                sampleRate: buffer.sampleRate,
            }),
        );
        cache.set(soundId, features);
        features.catch((error: unknown) => {
            cache.delete(soundId);
            reportFailure(error);
        });
    }
    return features;
}

export function preloadReferencePitch(
    soundId: string,
    soundUrl: string,
    loader: SoundLoader = soundLoader,
) {
    referencePitch(loader, soundId, soundUrl).catch(() => undefined);
}

/** Indication visuelle : le score utilise les features de référence du back, pas ce contour. */
export function useReferencePitch(
    soundId: string | null,
    soundUrl: string | null,
    loader: SoundLoader = soundLoader,
): SoundFeatures | null {
    const [reference, setReference] = useState<{ soundId: string; features: SoundFeatures } | null>(
        null,
    );

    useEffect(() => {
        if (!soundId || !soundUrl) return;
        let cancelled = false;
        referencePitch(loader, soundId, soundUrl)
            .then((features) => {
                if (!cancelled && features) setReference({ soundId, features });
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [soundId, soundUrl, loader]);

    return reference?.soundId === soundId ? reference.features : null;
}
