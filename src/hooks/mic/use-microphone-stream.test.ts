import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createFakeStream, deferred, installMicrophoneEnvironment } from "@/test/fake-microphone";
import { useMicrophone } from "./use-microphone";

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn() } }));
vi.mock("@/lib/audio/audio-context", () => ({ sharedAudioContext: () => ({ sampleRate: 48000 }) }));

describe("useMicrophone stream lifecycle", () => {
    const { getUserMedia } = installMicrophoneEnvironment();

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
});
