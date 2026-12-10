import { describe, expect, it } from "vitest";
import { ruleBoost } from "./rule-score";

describe("ruleBoost", () => {
    it("finds the take score before the multiplier", () => {
        expect(ruleBoost("double", { total: 140, pitch: 70, rhythm: 70 })).toEqual({
            baseTotal: 70,
            label: "×2",
        });
    });

    it("finds the take score before the bonus points", () => {
        expect(ruleBoost("bonus", { total: 110, pitch: 60, rhythm: 60 })).toEqual({
            baseTotal: 60,
            label: "+50",
        });
    });

    it("has no boost for a take without score, nor for a sabotage", () => {
        expect(ruleBoost("bonus", { total: 0, pitch: null, rhythm: null })).toBeNull();
        expect(ruleBoost("double", { total: 0, pitch: null, rhythm: null })).toBeNull();
        expect(ruleBoost("echo", { total: 70, pitch: 70, rhythm: 70 })).toBeNull();
    });
});
