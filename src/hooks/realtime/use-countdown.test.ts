import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./use-countdown";

afterEach(() => {
    vi.useRealTimers();
});

describe("useCountdown", () => {
    it("is null without a deadline", () => {
        const { result } = renderHook(() => useCountdown(null, () => 0));
        expect(result.current).toBeNull();
    });

    it("counts down whole seconds until the deadline, rounded up", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        let now = 10_000;
        const { result } = renderHook(() => useCountdown(13_000, () => now));

        expect(result.current).toBe(3);

        now = 11_200;
        await act(async () => vi.advanceTimersByTime(250));
        expect(result.current).toBe(2);

        now = 14_000;
        await act(async () => vi.advanceTimersByTime(250));
        expect(result.current).toBe(0);
    });

    it("never goes below zero", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const { result } = renderHook(() => useCountdown(1_000, () => 5_000));

        await act(async () => vi.advanceTimersByTime(250));
        expect(result.current).toBe(0);
    });
});
