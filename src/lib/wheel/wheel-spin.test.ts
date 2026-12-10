import { describe, expect, it } from "vitest";
import { spinAngle, spinDuration } from "./wheel-spin";

describe("spinDuration", () => {
    it("stops the wheel before the end of the phase to show the drawn rule", () => {
        expect(spinDuration(1_000, 7_000)).toBe(4_000);
        expect(spinDuration(1_000, 4_000)).toBe(1_500);
    });

    it("never returns a negative duration", () => {
        expect(spinDuration(1_000, 1_500)).toBe(0);
    });
});

describe("spinAngle", () => {
    it("starts at rest and ends exactly on the final angle", () => {
        expect(spinAngle(-200, 4_000, 2_000)).toBe(0);
        expect(spinAngle(0, 4_000, 2_000)).toBe(0);
        expect(spinAngle(4_000, 4_000, 2_000)).toBe(2_000);
        expect(spinAngle(9_000, 4_000, 2_000)).toBe(2_000);
    });

    it("slows down while getting closer to the final angle", () => {
        const first = spinAngle(1_000, 4_000, 2_000);
        const second = spinAngle(2_000, 4_000, 2_000) - first;
        const third = spinAngle(3_000, 4_000, 2_000) - first - second;
        expect(first).toBeGreaterThan(second);
        expect(second).toBeGreaterThan(third);
    });

    it("lands at once when there is no time to spin", () => {
        expect(spinAngle(0, 0, 2_000)).toBe(2_000);
    });
});
