import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTakeRecording } from "./use-take-recording";

const mic = vi.hoisted(() => ({
    status: "granted",
    stream: {},
    errorMessage: null,
    request: vi.fn(),
    setEnabled: vi.fn(),
}));
const capturedStatuses = vi.hoisted(() => [] as string[]);

vi.mock("@/hooks/mic/use-mic-level", () => ({ useMicLevelListener: () => mic }));
vi.mock("./use-take-waveform", () => ({
    useTakeWaveform: () => ({ bars: [], addLevels: () => {} }),
}));
vi.mock("./use-take-capture", () => ({
    useTakeCapture: (_stream: unknown, status: string) => {
        capturedStatuses.push(status);
        return null;
    },
}));

const startTake = (deadline: number | null = null) => {
    const hook = renderHook(() => useTakeRecording(5, 4, deadline, Date.now));
    act(() => hook.result.current.onStart());
    return hook;
};

describe("useTakeRecording", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        mic.status = "granted";
        mic.setEnabled.mockClear();
        capturedStatuses.length = 0;
    });
    afterEach(() => vi.useRealTimers());

    it("opens the microphone and the capture only after the countdown", () => {
        const { result } = startTake();

        expect(result.current.countdown).toBe(3);
        act(() => vi.advanceTimersByTime(2900));
        expect(capturedStatuses).not.toContain("recording");
        expect(mic.setEnabled).not.toHaveBeenCalledWith(true);

        act(() => vi.advanceTimersByTime(100));
        expect(result.current.status).toBe("recording");
        expect(capturedStatuses.at(-1)).toBe("recording");
        expect(mic.setEnabled).toHaveBeenLastCalledWith(true);
    });

    it("cancels the countdown without using the take", () => {
        const { result } = startTake();

        act(() => result.current.onStop());
        act(() => vi.advanceTimersByTime(5000));

        expect(result.current.status).toBe("idle");
        expect(capturedStatuses).not.toContain("recording");
    });

    it("cancels the countdown when the microphone is lost", () => {
        const { result, rerender } = startTake();

        mic.status = "error";
        rerender();

        expect(result.current.status).toBe("idle");
    });

    it("does not start the take when the deadline falls during the countdown", () => {
        const { result } = startTake(Date.now() + 2000);

        act(() => vi.advanceTimersByTime(4000));

        expect(result.current.status).toBe("done");
        expect(capturedStatuses).not.toContain("recording");
    });
});
