import { describe, expect, it } from "vitest";
import { roundsLabel } from "./rounds";

describe("roundsLabel", () => {
    it("uses the singular for one round", () => {
        expect(roundsLabel(1)).toBe("1 manche");
    });

    it("uses the plural otherwise", () => {
        expect(roundsLabel(3)).toBe("3 manches");
    });
});
