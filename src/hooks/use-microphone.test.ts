import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMicrophone } from "./use-microphone";

const { warn } = vi.hoisted(() => ({ warn: vi.fn() }));

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn } }));
vi.mock("@/lib/audio-context", () => ({ sharedAudioContext: () => ({ sampleRate: 48000 }) }));

const RAW_SETTINGS: MediaTrackSettings = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    sampleRate: 48000,
};

const createFakeStream = (settings: MediaTrackSettings = RAW_SETTINGS) => {
    const track = {
        stop: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        getSettings: () => settings,
        readyState: "live",
        enabled: true,
    };
    const stream = {
        getTracks: () => [track],
        getAudioTracks: () => [track],
    } as unknown as MediaStream;
    return { stream, track };
};

const releaseMicrophone = () => {
    const { result } = renderHook(() => useMicrophone());
    act(() => result.current.release());
};

const deferred = <T>() => {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
};

let getUserMedia: ReturnType<typeof vi.fn>;

describe("useMicrophone", () => {
    beforeEach(() => {
        releaseMicrophone();
        getUserMedia = vi.fn();
        warn.mockReset();
        vi.stubGlobal("isSecureContext", true);
        vi.stubGlobal("AudioContext", class {});
        Object.defineProperty(navigator, "mediaDevices", {
            value: { getUserMedia },
            configurable: true,
        });
    });

    afterEach(() => {
        releaseMicrophone();
        vi.unstubAllGlobals();
        Object.defineProperty(navigator, "mediaDevices", { value: undefined, configurable: true });
    });

    it("stays idle until request is called", () => {
        const { result } = renderHook(() => useMicrophone());

        expect(result.current.status).toBe("idle");
        expect(getUserMedia).not.toHaveBeenCalled();
    });

    it("prompts then exposes the stream once granted", async () => {
        const { stream } = createFakeStream();
        const pending = deferred<MediaStream>();
        getUserMedia.mockReturnValue(pending.promise);
        const { result } = renderHook(() => useMicrophone());

        act(() => result.current.request());
        expect(result.current.status).toBe("prompting");
        expect(getUserMedia).toHaveBeenCalledWith({
            audio: {
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false,
                channelCount: 1,
                sampleRate: 48000,
            },
        });

        await act(async () => pending.resolve(stream));
        expect(result.current.status).toBe("granted");
        expect(result.current.stream).toBe(stream);
        expect(result.current.errorMessage).toBeNull();
    });

    it("reports a denied permission on NotAllowedError", async () => {
        getUserMedia.mockRejectedValue(new DOMException("denied", "NotAllowedError"));
        const { result } = renderHook(() => useMicrophone());

        await act(async () => result.current.request());

        expect(result.current.status).toBe("denied");
        expect(result.current.errorMessage).toMatch(/refusé/);
    });

    it("reports a missing device on NotFoundError", async () => {
        getUserMedia.mockRejectedValue(new DOMException("none", "NotFoundError"));
        const { result } = renderHook(() => useMicrophone());

        await act(async () => result.current.request());

        expect(result.current.status).toBe("error");
        expect(result.current.errorMessage).toMatch(/Aucun micro/);
    });

    it("refuses to prompt outside a secure context", () => {
        vi.stubGlobal("isSecureContext", false);
        const { result } = renderHook(() => useMicrophone());

        act(() => result.current.request());

        expect(result.current.status).toBe("error");
        expect(result.current.errorMessage).toMatch(/HTTPS/);
        expect(getUserMedia).not.toHaveBeenCalled();
    });

    it("stops the tracks on release", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());

        act(() => result.current.release());

        expect(track.stop).toHaveBeenCalled();
        expect(result.current.status).toBe("idle");
        expect(result.current.stream).toBeNull();
    });

    it("keeps the stream when the component unmounts", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const first = renderHook(() => useMicrophone());
        await act(async () => first.result.current.request());

        first.unmount();
        const second = renderHook(() => useMicrophone());

        expect(track.stop).not.toHaveBeenCalled();
        expect(second.result.current.status).toBe("granted");
        expect(second.result.current.stream).toBe(stream);
        expect(getUserMedia).toHaveBeenCalledTimes(1);
    });

    it("reports a disconnection when the track ends", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());

        act(() => track.addEventListener.mock.calls[0][1]());

        expect(result.current.status).toBe("error");
        expect(result.current.stream).toBeNull();
        expect(result.current.errorMessage).toMatch(/déconnecté/);
    });

    it("removes the ended listener on release", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());

        act(() => result.current.release());

        expect(track.removeEventListener).toHaveBeenCalledWith(
            "ended",
            track.addEventListener.mock.calls[0][1],
        );
    });

    it("mutes and unmutes the tracks without releasing the stream", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());

        expect(result.current.enabled).toBe(true);
        act(() => result.current.setEnabled(false));
        expect(track.enabled).toBe(false);
        expect(result.current.enabled).toBe(false);
        expect(track.stop).not.toHaveBeenCalled();

        act(() => result.current.request());
        expect(getUserMedia).toHaveBeenCalledTimes(1);

        act(() => result.current.setEnabled(true));
        expect(track.enabled).toBe(true);
        expect(result.current.enabled).toBe(true);
    });

    it("stops a stream granted after release", async () => {
        const { stream, track } = createFakeStream();
        const pending = deferred<MediaStream>();
        getUserMedia.mockReturnValue(pending.promise);
        const { result } = renderHook(() => useMicrophone());
        act(() => result.current.request());

        act(() => result.current.release());
        await act(async () => pending.resolve(stream));

        expect(track.stop).toHaveBeenCalled();
    });

    it("reuses a live stream instead of asking again", async () => {
        const { stream, track } = createFakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());

        act(() => result.current.request());

        expect(getUserMedia).toHaveBeenCalledTimes(1);
        expect(track.stop).not.toHaveBeenCalled();
        expect(result.current.status).toBe("granted");
    });

    it("asks again when the granted stream is no longer live", async () => {
        const first = createFakeStream();
        const second = createFakeStream();
        getUserMedia.mockResolvedValueOnce(first.stream).mockResolvedValueOnce(second.stream);
        const { result } = renderHook(() => useMicrophone());
        await act(async () => result.current.request());
        first.track.readyState = "ended";

        await act(async () => result.current.request());

        expect(getUserMedia).toHaveBeenCalledTimes(2);
        expect(result.current.stream).toBe(second.stream);
    });

    it("ignores a second request while prompting", () => {
        getUserMedia.mockReturnValue(deferred<MediaStream>().promise);
        const { result } = renderHook(() => useMicrophone());

        act(() => result.current.request());
        act(() => result.current.request());

        expect(getUserMedia).toHaveBeenCalledTimes(1);
    });

    it("does not report a track that honours the raw constraints", async () => {
        getUserMedia.mockResolvedValue(createFakeStream().stream);
        const { result } = renderHook(() => useMicrophone());

        await act(async () => result.current.request());

        expect(warn).not.toHaveBeenCalled();
    });

    it("reports browser processing the browser kept active", async () => {
        const { stream } = createFakeStream({
            ...RAW_SETTINGS,
            echoCancellation: true,
            autoGainControl: true,
        });
        getUserMedia.mockResolvedValue(stream);
        const { result } = renderHook(() => useMicrophone());

        await act(async () => result.current.request());

        expect(warn).toHaveBeenCalledWith("Microphone browser processing still active", {
            processing: "echoCancellation,autoGainControl",
        });
        expect(result.current.status).toBe("granted");
    });

    it("reports a sample rate different from the AudioContext", async () => {
        getUserMedia.mockResolvedValue(
            createFakeStream({ ...RAW_SETTINGS, sampleRate: 44100 }).stream,
        );
        const { result } = renderHook(() => useMicrophone());

        await act(async () => result.current.request());

        expect(warn).toHaveBeenCalledWith("Microphone sample rate differs from AudioContext", {
            microphone: "44100",
            context: "48000",
        });
    });
});
