import { describe, expect, it } from "vitest";
import { firstFreeColor, PLAYER_COLORS } from "./player-colors";

describe("firstFreeColor", () => {
    it("picks the first color of the palette nobody uses", () => {
        expect(firstFreeColor([])).toBe("chart-1");
        expect(firstFreeColor(["chart-1", "chart-2", "chart-4"])).toBe("chart-3");
    });

    it("offers one color per seat of a full room", () => {
        const allButLast = PLAYER_COLORS.slice(0, -1).map((color) => color.id);
        expect(firstFreeColor(allButLast)).toBe("chart-8");
    });
});
