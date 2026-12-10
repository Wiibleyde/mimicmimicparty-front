import { describe, expect, it } from "vitest";
import { SABOTAGE_RULES, WHEEL_RULES, wheelRule, wheelRuleIndex } from "./wheel-rules";

describe("wheel rules", () => {
    it("places every rule once on the wheel", () => {
        const ids = WHEEL_RULES.map(({ id }) => id);
        expect(new Set(ids).size).toBe(7);
        for (const [index, id] of ids.entries()) expect(wheelRuleIndex(id)).toBe(index);
    });

    it("never paints two neighbouring slices with the same color", () => {
        for (const [index, rule] of WHEEL_RULES.entries()) {
            const next = WHEEL_RULES[(index + 1) % WHEEL_RULES.length];
            expect(rule.fill).not.toBe(next?.fill);
        }
    });

    it("lists the five sabotages shown on the home page", () => {
        expect(SABOTAGE_RULES.map(({ label }) => label)).toEqual([
            "Saturé",
            "Écho",
            "Pitch",
            "Découpé",
            "Pet",
        ]);
    });

    it("describes a drawn rule", () => {
        expect(wheelRule("double")).toMatchObject({ id: "double", kind: "score", label: "×2" });
    });
});
