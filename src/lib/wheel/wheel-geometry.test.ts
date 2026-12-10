import { describe, expect, it } from "vitest";
import {
    labelFontSize,
    point,
    sliceColor,
    targetAngle,
    WHEEL_CENTER_X,
    WHEEL_CENTER_Y,
    WHEEL_RADIUS,
    winningIndex,
} from "./wheel-geometry";

describe("point", () => {
    it("places 0 degrees at the top of the wheel", () => {
        const [x, y] = point(0);

        expect(x).toBeCloseTo(WHEEL_CENTER_X);
        expect(y).toBeCloseTo(WHEEL_CENTER_Y - WHEEL_RADIUS);
    });

    it("places 90 degrees on the right of the wheel", () => {
        const [x, y] = point(90);

        expect(x).toBeCloseTo(WHEEL_CENTER_X + WHEEL_RADIUS);
        expect(y).toBeCloseTo(WHEEL_CENTER_Y);
    });
});

describe("winningIndex", () => {
    it("picks the first slice when the wheel has not turned", () => {
        expect(winningIndex(0, 4)).toBe(0);
    });

    it("picks the slice that ends up under the pointer after a rotation", () => {
        expect(winningIndex(-100, 4)).toBe(1);
        expect(winningIndex(100, 4)).toBe(2);
    });

    it("wraps full turns", () => {
        expect(winningIndex(720 + 100, 4)).toBe(winningIndex(100, 4));
    });
});

describe("sliceColor", () => {
    const colors = ["a", "b", "c", "d"];

    it("cycles through the palette", () => {
        expect(sliceColor(colors, 1, 6)).toBe("b");
        expect(sliceColor(colors, 4, 6)).toBe("a");
    });

    it("shifts the last slice when it would repeat the first one", () => {
        expect(sliceColor(colors, 4, 5)).toBe("b");
    });
});

describe("labelFontSize", () => {
    it("caps short labels at the maximum size", () => {
        expect(labelFontSize("A", 2)).toBe(14);
    });

    it("shrinks long labels", () => {
        expect(labelFontSize("Un libellé vraiment long", 4)).toBeLessThan(14);
    });
});

describe("targetAngle", () => {
    it("stops every slice under the pointer, after the requested full turns", () => {
        for (let index = 0; index < 7; index++) {
            const angle = targetAngle(index, 7, 5);
            expect(winningIndex(angle, 7)).toBe(index);
            expect(angle).toBeGreaterThan(5 * 360);
            expect(angle).toBeLessThan(6 * 360);
        }
    });
});
