import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useTakeRecording } from "./use-take-recording";

const LOUD_SAMPLE = 160;

const microphone = vi.hoisted(() => ({
    status: "granted",
    stream: {},
    enabled: true,
    errorMessage: null,
    request: () => {},
    setEnabled: () => {},
}));

vi.mock("@/hooks/mic/use-microphone", () => ({ useMicrophone: () => microphone }));
vi.mock("./use-take-capture", () => ({ useTakeCapture: () => null }));
vi.mock("@/lib/audio/audio-context", () => ({
    sharedAudioContext: () => ({
        resume: async () => {},
        createMediaStreamSource: () => ({ connect: () => {}, disconnect: () => {} }),
        createAnalyser: () => ({
            fftSize: 0,
            getByteTimeDomainData: (data: Uint8Array) => data.fill(LOUD_SAMPLE),
            disconnect: () => {},
        }),
    }),
}));

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

it("does not render on every frame of a take", () => {
    let renders = 0;
    const { result } = renderHook(() => {
        renders += 1;
        return useTakeRecording(4, 8);
    });
    act(() => result.current.onStart());
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.status).toBe("recording");

    renders = 0;
    for (let elapsedMs = 0; elapsedMs < 2000; elapsedMs += 20) {
        act(() => vi.advanceTimersByTime(20));
    }

    expect(result.current.waveform.filter((bar) => bar > 0).length).toBeGreaterThanOrEqual(4);
    expect(renders).toBeLessThan(40);
});
