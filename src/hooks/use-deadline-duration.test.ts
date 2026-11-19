import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useDeadlineDuration } from "./use-deadline-duration";

describe("useDeadlineDuration", () => {
    it("falls back without a deadline", () => {
        const { result } = renderHook(() => useDeadlineDuration(null, () => 0, 15));
        expect(result.current).toBe(15);
    });

    it("stays stable across renders while the deadline is unchanged", () => {
        let now = 10_000;
        const { result, rerender } = renderHook(() => useDeadlineDuration(20_000, () => now, 15));
        expect(result.current).toBe(10);

        now = 14_000;
        rerender();
        expect(result.current).toBe(10);
    });

    it("recomputes when a new deadline arrives", () => {
        let now = 10_000;
        let deadline = 20_000;
        const { result, rerender } = renderHook(() => useDeadlineDuration(deadline, () => now, 15));

        now = 30_000;
        deadline = 35_000;
        rerender();
        expect(result.current).toBe(5);
    });

    it("never goes below one second", () => {
        const { result } = renderHook(() => useDeadlineDuration(1_000, () => 5_000, 15));
        expect(result.current).toBe(1);
    });
});
