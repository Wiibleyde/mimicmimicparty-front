export type TakeAudio = { blob: Blob; mimeType: string };

export type TakeRecorderSession = { stop: () => Promise<TakeAudio | null> };

const MIME_TYPES = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"];
const AUDIO_BITS_PER_SECOND = 64_000;
const TIMESLICE_MS = 1000;
const STOP_TIMEOUT_MS = 500;
export const TAKE_AUDIO_MAX_BYTES = 512 * 1024;

export class MediaRecorderUnsupportedError extends Error {
    constructor() {
        super("MediaRecorder is not supported");
        this.name = "MediaRecorderUnsupportedError";
    }
}

export class TakeAudioTooLargeError extends Error {
    constructor(bytes: number) {
        super(`Take audio exceeds ${TAKE_AUDIO_MAX_BYTES} bytes (${bytes})`);
        this.name = "TakeAudioTooLargeError";
    }
}

export function pickTakeMimeType(): string | null {
    if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return null;
    return MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

const stopTracks = (stream: MediaStream) => {
    for (const track of stream.getTracks()) track.stop();
};

export function startTakeRecorder(stream: MediaStream): TakeRecorderSession {
    const mimeType = pickTakeMimeType();
    if (!mimeType) throw new MediaRecorderUnsupportedError();

    // Pourquoi forcer `enabled` : voir enregistrement-prise.md.
    const recordedStream = stream.clone();
    for (const track of recordedStream.getTracks()) track.enabled = true;
    try {
        return record(recordedStream, mimeType);
    } catch (error) {
        stopTracks(recordedStream);
        throw error;
    }
}

function record(recordedStream: MediaStream, mimeType: string): TakeRecorderSession {
    const recorder = new MediaRecorder(recordedStream, {
        mimeType,
        audioBitsPerSecond: AUDIO_BITS_PER_SECOND,
    });
    const chunks: Blob[] = [];
    let bytes = 0;
    let failure: unknown = null;
    recorder.ondataavailable = (event) => {
        if (event.data.size === 0) return;
        chunks.push(event.data);
        bytes += event.data.size;
    };
    const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
        recorder.onerror = (event) => {
            failure = (event as ErrorEvent).error ?? new Error("MediaRecorder error");
            resolve();
        };
    });
    recorder.start(TIMESLICE_MS);

    let stopping: Promise<TakeAudio | null> | null = null;
    const stop = () => {
        stopping ??= (async () => {
            if (recorder.state !== "inactive") recorder.stop();
            await Promise.race([
                stopped,
                new Promise((resolve) => setTimeout(resolve, STOP_TIMEOUT_MS)),
            ]);
            stopTracks(recordedStream);
            if (failure) throw failure;
            if (bytes > TAKE_AUDIO_MAX_BYTES) throw new TakeAudioTooLargeError(bytes);
            if (bytes === 0) return null;
            const type = recorder.mimeType || mimeType;
            return { blob: new Blob(chunks, { type }), mimeType: type };
        })();
        return stopping;
    };

    return { stop };
}
