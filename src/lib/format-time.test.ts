import { describe, expect, it } from "vitest";
import { formatTime } from "./format-time";

describe("formatTime", () => {
    it("formats seconds as mm:ss", () => {
        expect(formatTime(0)).toBe("00:00");
        expect(formatTime(9)).toBe("00:09");
        expect(formatTime(65)).toBe("01:05");
        expect(formatTime(600)).toBe("10:00");
    });

    it("truncates fractions of a second", () => {
        expect(formatTime(59.9)).toBe("00:59");
    });

    it("clamps negative values to zero", () => {
        expect(formatTime(-5)).toBe("00:00");
    });
});
