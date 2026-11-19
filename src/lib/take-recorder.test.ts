import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    MediaRecorderUnsupportedError,
    pickTakeMimeType,
    startTakeRecorder,
    TAKE_AUDIO_MAX_BYTES,
    TakeAudioTooLargeError,
} from "./take-recorder";

type FakeTrack = { enabled: boolean; stop: ReturnType<typeof vi.fn> };

class FakeMediaRecorder {
    static supported = new Set(["audio/webm;codecs=opus"]);
    static instances: FakeMediaRecorder[] = [];
    static isTypeSupported = (type: string) => FakeMediaRecorder.supported.has(type);
    static startError: Error | null = null;

    state: RecordingState = "inactive";
    mimeType: string;
    ondataavailable: ((event: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    onerror: ((event: { error: Error }) => void) | null = null;
    timeslice: number | undefined;
    stream: { getTracks: () => FakeTrack[] };
    options: MediaRecorderOptions;

    constructor(stream: { getTracks: () => FakeTrack[] }, options: MediaRecorderOptions) {
        this.stream = stream;
        this.options = options;
        this.mimeType = options.mimeType ?? "";
        FakeMediaRecorder.instances.push(this);
    }

    start(timeslice?: number) {
        if (FakeMediaRecorder.startError) throw FakeMediaRecorder.startError;
        this.state = "recording";
        this.timeslice = timeslice;
    }

    stop() {
        this.state = "inactive";
    }

    emit(data: Blob) {
        this.ondataavailable?.({ data });
    }
}

const fakeStream = () => {
    const clonedTracks: FakeTrack[] = [{ enabled: false, stop: vi.fn() }];
    const stream = {
        clone: () => ({ getTracks: () => clonedTracks }),
    } as unknown as MediaStream;
    return { stream, clonedTracks };
};

const recorder = () => FakeMediaRecorder.instances[0];

describe("take-recorder", () => {
    beforeEach(() => {
        FakeMediaRecorder.instances = [];
        FakeMediaRecorder.supported = new Set(["audio/webm;codecs=opus"]);
        FakeMediaRecorder.startError = null;
        vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("prefers webm/opus, then ogg/opus, then mp4", () => {
        expect(pickTakeMimeType()).toBe("audio/webm;codecs=opus");
        FakeMediaRecorder.supported = new Set(["audio/ogg;codecs=opus", "audio/mp4"]);
        expect(pickTakeMimeType()).toBe("audio/ogg;codecs=opus");
        FakeMediaRecorder.supported = new Set(["audio/mp4"]);
        expect(pickTakeMimeType()).toBe("audio/mp4");
        FakeMediaRecorder.supported = new Set();
        expect(pickTakeMimeType()).toBeNull();
    });

    it("refuses to start without MediaRecorder", () => {
        vi.stubGlobal("MediaRecorder", undefined);

        expect(() => startTakeRecorder(fakeStream().stream)).toThrow(MediaRecorderUnsupportedError);
    });

    it("stops the cloned tracks when the recorder fails to start", () => {
        const { stream, clonedTracks } = fakeStream();
        FakeMediaRecorder.startError = new DOMException("inactive stream", "NotSupportedError");

        expect(() => startTakeRecorder(stream)).toThrow("inactive stream");
        expect(clonedTracks[0].stop).toHaveBeenCalled();
    });

    it("records an enabled clone of the microphone stream in 1 s slices", () => {
        const { stream, clonedTracks } = fakeStream();
        startTakeRecorder(stream);

        expect(recorder().stream.getTracks()).toBe(clonedTracks);
        expect(clonedTracks[0].enabled).toBe(true);
        expect(recorder().timeslice).toBe(1000);
        expect(recorder().options.mimeType).toBe("audio/webm;codecs=opus");
    });

    it("returns the chunks as one blob with the recorder mime type and stops the clone", async () => {
        const { stream, clonedTracks } = fakeStream();
        const session = startTakeRecorder(stream);
        recorder().emit(new Blob(["ab"]));
        recorder().emit(new Blob([]));
        recorder().emit(new Blob(["cd"]));

        const stopping = session.stop();
        recorder().onstop?.();
        const audio = await stopping;

        expect(audio?.mimeType).toBe("audio/webm;codecs=opus");
        expect(audio?.blob.type).toBe("audio/webm;codecs=opus");
        expect(await audio?.blob.text()).toBe("abcd");
        expect(clonedTracks[0].stop).toHaveBeenCalled();
    });

    it("returns null when nothing was recorded", async () => {
        const session = startTakeRecorder(fakeStream().stream);
        const stopping = session.stop();
        recorder().onstop?.();

        expect(await stopping).toBeNull();
    });

    it("gives up waiting for the stop event after a timeout", async () => {
        vi.useFakeTimers();
        const session = startTakeRecorder(fakeStream().stream);
        recorder().emit(new Blob(["ab"]));

        const stopping = session.stop();
        await vi.advanceTimersByTimeAsync(500);

        expect(await (await stopping)?.blob.text()).toBe("ab");
    });

    it("rejects a recording larger than the upload limit", async () => {
        const session = startTakeRecorder(fakeStream().stream);
        recorder().emit(new Blob([new Uint8Array(TAKE_AUDIO_MAX_BYTES + 1)]));
        const stopping = session.stop();
        recorder().onstop?.();

        await expect(stopping).rejects.toBeInstanceOf(TakeAudioTooLargeError);
    });

    it("rejects with the recorder error", async () => {
        const session = startTakeRecorder(fakeStream().stream);
        const error = new Error("device lost");
        recorder().onerror?.({ error });

        await expect(session.stop()).rejects.toBe(error);
    });
});
