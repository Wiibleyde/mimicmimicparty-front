import { describe, expect, it } from "vitest";
import { ruleBoost } from "@/lib/wheel/rule-boost";
import { wheelRule } from "@/lib/wheel/wheel-rules";

describe("ruleBoost", () => {
    it("shows the rule label and the boosted total", () => {
        expect(ruleBoost("double", 7, 14.4)).toBe(`${wheelRule("double").label} : 14 pts`);
    });

    it("shows nothing without a rule, a boosted total or any change", () => {
        expect(ruleBoost(null, 7, 14)).toBeNull();
        expect(ruleBoost("double", 7, null)).toBeNull();
        expect(ruleBoost("double", 7, 7)).toBeNull();
    });
});
