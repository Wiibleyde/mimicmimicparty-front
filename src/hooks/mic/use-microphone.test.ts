import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createFakeStream, deferred, installMicrophoneEnvironment } from "@/test/fake-microphone";
import { useMicrophone } from "./use-microphone";

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn() } }));
vi.mock("@/lib/audio/audio-context", () => ({ sharedAudioContext: () => ({ sampleRate: 48000 }) }));

describe("useMicrophone permission request", () => {
    const { getUserMedia } = installMicrophoneEnvironment();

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

    it("ignores a second request while prompting", () => {
        getUserMedia.mockReturnValue(deferred<MediaStream>().promise);
        const { result } = renderHook(() => useMicrophone());

        act(() => result.current.request());
        act(() => result.current.request());

        expect(getUserMedia).toHaveBeenCalledTimes(1);
    });
});
