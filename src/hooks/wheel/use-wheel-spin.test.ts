import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { targetAngle } from "@/lib/wheel/wheel-geometry";
import { WHEEL_SPIN_TURNS } from "@/lib/wheel/wheel-spin";
import { useWheelSpin } from "./use-wheel-spin";

const WHEEL_MS = 6_000;
const FINAL_ANGLE = targetAngle(2, 7, WHEEL_SPIN_TURNS);

const rotor = () => ({ current: document.createElementNS("http://www.w3.org/2000/svg", "g") });
const rotation = (element: SVGGElement) =>
    Number(element.style.transform.match(/rotate\((.+)deg\)/)?.[1] ?? 0);

const spin = (now: number, startAt: number | null = 1_000) => {
    const rotorRef = rotor();
    const landed = renderHook(() =>
        useWheelSpin({
            rotorRef,
            startAt,
            deadline: 7_000,
            index: 2,
            count: 7,
            serverNow: () => now,
        }),
    ).result.current;
    return { landed, angle: rotation(rotorRef.current) };
};

describe("useWheelSpin", () => {
    it("stays at rest without a wheel round", () => {
        expect(spin(3_000, null)).toEqual({ angle: 0, landed: false });
    });

    it("turns the wheel according to the server time", () => {
        const { angle, landed } = spin(3_000);
        expect(landed).toBe(false);
        expect(angle).toBeGreaterThan(0);
        expect(angle).toBeLessThan(FINAL_ANGLE);
    });

    it("lands on the drawn slice for a player who joins late", () => {
        expect(spin(6_000)).toEqual({ angle: FINAL_ANGLE, landed: true });
    });

    it("never shows the previous wheel as landed when the next round starts", () => {
        let now = 6_000;
        const rotorRef = rotor();
        const renders: boolean[] = [];
        const { rerender } = renderHook(
            ({ startAt }: { startAt: number | null }) => {
                const landed = useWheelSpin({
                    rotorRef,
                    startAt,
                    deadline: startAt === null ? null : startAt + WHEEL_MS,
                    index: 2,
                    count: 7,
                    serverNow: () => now,
                });
                renders.push(landed);
                return landed;
            },
            { initialProps: { startAt: 1_000 as number | null } },
        );
        expect(renders.at(-1)).toBe(true);

        rerender({ startAt: null });
        expect(renders.at(-1)).toBe(false);

        now = 20_000;
        const firstOfNextWheel = renders.length;
        rerender({ startAt: 20_000 });
        expect(renders.slice(firstOfNextWheel).every((landed) => !landed)).toBe(true);
        expect(rotation(rotorRef.current)).toBe(0);
    });
});
