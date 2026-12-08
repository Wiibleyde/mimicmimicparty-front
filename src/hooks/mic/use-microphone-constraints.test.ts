import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    createFakeStream,
    installMicrophoneEnvironment,
    RAW_SETTINGS,
} from "@/test/fake-microphone";
import { useMicrophone } from "./use-microphone";

const { warn } = vi.hoisted(() => ({ warn: vi.fn() }));

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn } }));
vi.mock("@/lib/audio/audio-context", () => ({ sharedAudioContext: () => ({ sampleRate: 48000 }) }));

describe("useMicrophone ignored constraints", () => {
    const { getUserMedia } = installMicrophoneEnvironment();

    beforeEach(() => {
        warn.mockReset();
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
