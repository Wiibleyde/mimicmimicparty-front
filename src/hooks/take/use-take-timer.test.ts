import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTakeTimer } from "./use-take-timer";

type Timer = { current: ReturnType<typeof useTakeTimer> };

const startRecording = (result: Timer) => {
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(3000));
};

describe("useTakeTimer", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("starts idle at zero", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        expect(result.current.status).toBe("idle");
        expect(result.current.elapsedSeconds).toBe(0);
    });

    it("counts up while recording", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        startRecording(result);
        act(() => vi.advanceTimersByTime(2000));
        expect(result.current.status).toBe("recording");
        expect(result.current.elapsedSeconds).toBe(2);
    });

    it("stops by itself at the max duration", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        startRecording(result);
        act(() => vi.advanceTimersByTime(6000));
        expect(result.current.status).toBe("done");
        expect(result.current.elapsedSeconds).toBe(5);
    });

    it("stops on demand and keeps the elapsed time", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        startRecording(result);
        act(() => vi.advanceTimersByTime(1500));
        act(() => result.current.stop());
        act(() => vi.advanceTimersByTime(3000));
        expect(result.current.status).toBe("done");
        expect(result.current.elapsedSeconds).toBe(1.5);
    });

    it("goes back to idle on reset so a new take can start", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        startRecording(result);
        act(() => vi.advanceTimersByTime(6000));
        expect(result.current.status).toBe("done");

        act(() => result.current.reset());

        expect(result.current.status).toBe("idle");
        expect(result.current.elapsedSeconds).toBe(0);
        expect(result.current.startedAt).toBeNull();
    });

    it("stops at the server deadline before the max duration", () => {
        const deadline = Date.now() + 6000;
        const { result } = renderHook(() => useTakeTimer(15, deadline, Date.now));
        startRecording(result);
        act(() => vi.advanceTimersByTime(3000));
        expect(result.current.status).toBe("done");
        expect(result.current.elapsedSeconds).toBeCloseTo(3);
    });

    it("forbids a take once the server deadline has passed", () => {
        const deadline = Date.now() + 1000;
        const { result } = renderHook(() => useTakeTimer(15, deadline, Date.now));
        act(() => vi.advanceTimersByTime(1000));
        expect(result.current.status).toBe("done");

        act(() => result.current.start());
        act(() => vi.advanceTimersByTime(500));
        expect(result.current.status).toBe("done");
        expect(result.current.startedAt).toBeNull();
    });

    it("counts down 3, 2, 1 before recording", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        act(() => result.current.start());

        for (const digit of [3, 2, 1]) {
            expect(result.current.status).toBe("countdown");
            expect(result.current.countdown).toBe(digit);
            expect(result.current.startedAt).toBeNull();
            act(() => vi.advanceTimersByTime(1000));
        }

        expect(result.current.status).toBe("recording");
        expect(result.current.countdown).toBeNull();
        expect(result.current.elapsedSeconds).toBe(0);
    });

    it("leaves the countdown out of the max duration", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        startRecording(result);
        act(() => vi.advanceTimersByTime(4900));
        expect(result.current.status).toBe("recording");
    });

    it("goes back to idle when reset during the countdown", () => {
        const { result } = renderHook(() => useTakeTimer(5));
        act(() => result.current.start());
        act(() => vi.advanceTimersByTime(1000));

        act(() => result.current.reset());
        act(() => vi.advanceTimersByTime(5000));

        expect(result.current.status).toBe("idle");
        expect(result.current.countdown).toBeNull();
        expect(result.current.startedAt).toBeNull();
    });

    it.each([2000, 3000])(
        "never records when the deadline falls %i ms into the countdown",
        (delay) => {
            const deadline = Date.now() + delay;
            const { result } = renderHook(() => useTakeTimer(15, deadline, Date.now));
            act(() => result.current.start());
            act(() => vi.advanceTimersByTime(4000));

            expect(result.current.status).toBe("done");
            expect(result.current.countdown).toBeNull();
            expect(result.current.startedAt).toBeNull();
        },
    );
});
