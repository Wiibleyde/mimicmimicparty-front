import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { targetAngle } from "@/lib/wheel/wheel-geometry";
import { WHEEL_SPIN_TURNS } from "@/lib/wheel/wheel-spin";
import { useWheelSpin, type WheelSpin } from "./use-wheel-spin";

const WHEEL_MS = 6_000;

const spin = (now: number, startAt: number | null = 1_000) =>
    renderHook(() =>
        useWheelSpin({ startAt, deadline: 7_000, index: 2, count: 7, serverNow: () => now }),
    ).result.current;

describe("useWheelSpin", () => {
    it("stays at rest without a wheel round", () => {
        expect(spin(3_000, null)).toEqual({ angle: 0, landed: false });
    });

    it("turns the wheel according to the server time", () => {
        const { angle, landed } = spin(3_000);
        expect(landed).toBe(false);
        expect(angle).toBeGreaterThan(0);
        expect(angle).toBeLessThan(targetAngle(2, 7, WHEEL_SPIN_TURNS));
    });

    it("lands on the drawn slice for a player who joins late", () => {
        expect(spin(6_000)).toEqual({ angle: targetAngle(2, 7, WHEEL_SPIN_TURNS), landed: true });
    });

    it("never shows the previous wheel as landed when the next round starts", () => {
        let now = 6_000;
        const renders: WheelSpin[] = [];
        const { rerender } = renderHook(
            ({ startAt, index }: { startAt: number | null; index: number }) => {
                const result = useWheelSpin({
                    startAt,
                    deadline: startAt === null ? null : startAt + WHEEL_MS,
                    index,
                    count: 7,
                    serverNow: () => now,
                });
                renders.push(result);
                return result;
            },
            { initialProps: { startAt: 1_000 as number | null, index: 2 } },
        );
        expect(renders.at(-1)?.landed).toBe(true);

        rerender({ startAt: null, index: 2 });
        expect(renders.at(-1)).toEqual({ angle: 0, landed: false });

        now = 20_000;
        const firstOfNextWheel = renders.length;
        rerender({ startAt: 20_000, index: 5 });
        expect(renders.slice(firstOfNextWheel).every(({ landed }) => !landed)).toBe(true);
        expect(renders.at(-1)).toEqual({ angle: 0, landed: false });
    });
});
