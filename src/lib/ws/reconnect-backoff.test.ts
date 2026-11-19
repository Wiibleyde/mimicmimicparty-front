import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRetryCountdown, reconnectDelayMs } from "./reconnect-backoff";

describe("reconnectDelayMs", () => {
    it("doubles the delay at each attempt, jittered between half and the full delay", () => {
        expect(reconnectDelayMs(0, 500, 30_000, () => 0)).toBe(250);
        expect(reconnectDelayMs(0, 500, 30_000, () => 1)).toBe(500);
        expect(reconnectDelayMs(2, 500, 30_000, () => 1)).toBe(2000);
    });

    it("caps the delay", () => {
        expect(reconnectDelayMs(20, 500, 30_000, () => 1)).toBe(30_000);
    });
});

describe("createRetryCountdown", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("reports the remaining time while counting down, then null once stopped", () => {
        const onRetryIn = vi.fn();
        const countdown = createRetryCountdown(onRetryIn);

        countdown.start(1000);
        expect(onRetryIn).toHaveBeenLastCalledWith(1000);
        vi.advanceTimersByTime(500);
        expect(onRetryIn).toHaveBeenLastCalledWith(500);

        countdown.stop();
        expect(onRetryIn).toHaveBeenLastCalledWith(null);
        const calls = onRetryIn.mock.calls.length;
        vi.advanceTimersByTime(1000);
        expect(onRetryIn).toHaveBeenCalledTimes(calls);
    });
});
