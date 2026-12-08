import { describe, expect, it } from "vitest";
import { evaluateGate } from "./gate.ts";
import { passing } from "./passing-metrics.ts";
import type { QualityMetrics } from "./types.ts";

describe("evaluateGate", () => {
    it("passe quand chaque métrique respecte son seuil", () => {
        expect(evaluateGate(passing).every((condition) => condition.passed)).toBe(true);
    });

    it("échoue sur la couverture, la duplication ou une faille", () => {
        const failed = (metrics: Partial<QualityMetrics>) =>
            evaluateGate({ ...passing, ...metrics })
                .filter((condition) => !condition.passed)
                .map((condition) => condition.metric);
        expect(failed({ lineCoveragePercent: 39.9 })).toEqual(["lineCoveragePercent"]);
        expect(failed({ duplicationPercent: 3.1 })).toEqual(["duplicationPercent"]);
        expect(failed({ securityFindings: 1 })).toEqual(["securityFindings"]);
    });

    it("échoue quand un rapport manque", () => {
        const conditions = evaluateGate({ ...passing, duplicationPercent: null });
        expect(conditions.find((c) => c.metric === "duplicationPercent")?.passed).toBe(false);
    });

    it("le code mort ne bloque pas", () => {
        expect(evaluateGate({ ...passing, unusedCode: 100 }).every((c) => c.passed)).toBe(true);
    });
});
