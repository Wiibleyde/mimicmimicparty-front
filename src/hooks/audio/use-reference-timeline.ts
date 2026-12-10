import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api/url";
import { type SoundLoader, soundLoader } from "@/lib/audio/sound-loader";
import { buildReferenceTimeline, type ReferenceTimeline } from "@/lib/take/reference-timeline";
import type { SoundFeatures } from "@/lib/ws/protocol";

export function useReferenceTimeline(
    soundId: string | null,
    soundUrl: string | null,
    features: SoundFeatures | null,
    maxSeconds: number,
    slotCount: number,
    loader: SoundLoader = soundLoader,
): ReferenceTimeline | null {
    const [timeline, setTimeline] = useState<{
        soundId: string;
        value: ReferenceTimeline;
    } | null>(null);

    useEffect(() => {
        if (!soundId || !soundUrl || !features) return;
        let cancelled = false;
        loader
            .load(soundId, apiUrl(soundUrl))
            .then((buffer) => {
                if (cancelled) return;
                const value = buildReferenceTimeline(
                    buffer,
                    features.onsets,
                    maxSeconds,
                    slotCount,
                );
                if (value) setTimeline({ soundId, value });
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [soundId, soundUrl, features, maxSeconds, slotCount, loader]);

    return features && timeline?.soundId === soundId ? timeline.value : null;
}
