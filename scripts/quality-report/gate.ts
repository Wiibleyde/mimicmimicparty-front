import type { GateCondition, QualityMetrics } from "./types.ts";

export const QUALITY_GATE = {
    minLineCoveragePercent: 40,
    maxDuplicationPercent: 3,
    maxSecurityFindings: 0,
};

export function evaluateGate(metrics: QualityMetrics): GateCondition[] {
    const { lineCoveragePercent, duplicationPercent, securityFindings } = metrics;
    return [
        {
            metric: "lineCoveragePercent",
            passed:
                lineCoveragePercent !== null &&
                lineCoveragePercent >= QUALITY_GATE.minLineCoveragePercent,
        },
        {
            metric: "duplicationPercent",
            passed:
                duplicationPercent !== null &&
                duplicationPercent <= QUALITY_GATE.maxDuplicationPercent,
        },
        {
            metric: "securityFindings",
            passed:
                securityFindings !== null && securityFindings <= QUALITY_GATE.maxSecurityFindings,
        },
    ];
}
