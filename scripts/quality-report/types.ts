export type QualityMetrics = {
    lineCoveragePercent: number | null;
    functionCoveragePercent: number | null;
    duplicationPercent: number | null;
    securityFindings: number | null;
    unusedCode: number | null;
};

export type GateCondition = {
    metric: keyof QualityMetrics;
    passed: boolean;
};

export type QualityReport = {
    metrics: QualityMetrics;
    passed: boolean;
};
