import { errorReporter } from "@/lib/sentry";

const BROWSER_PROCESSING = ["echoCancellation", "noiseSuppression", "autoGainControl"] as const;

export const rawAudioConstraints = (sampleRate: number | undefined): MediaTrackConstraints => ({
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: 1,
    sampleRate,
});

/** Signale les contraintes « brutes » que le navigateur n'a pas respectées. */
export const reportIgnoredConstraints = (
    stream: MediaStream,
    contextSampleRate: number | undefined,
) => {
    for (const track of stream.getAudioTracks()) {
        const settings = track.getSettings();
        const active = BROWSER_PROCESSING.filter((name) => settings[name] === true);
        if (active.length > 0) {
            errorReporter.warn("Microphone browser processing still active", {
                processing: active.join(","),
            });
        }
        if (
            contextSampleRate !== undefined &&
            settings.sampleRate !== undefined &&
            settings.sampleRate !== contextSampleRate
        ) {
            errorReporter.warn("Microphone sample rate differs from AudioContext", {
                microphone: String(settings.sampleRate),
                context: String(contextSampleRate),
            });
        }
    }
};
