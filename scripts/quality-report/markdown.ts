import { formatMetric } from "./format-metric.ts";
import { evaluateGate, QUALITY_GATE } from "./gate.ts";
import type { QualityMetrics, QualityReport } from "./types.ts";

export const PR_COMMENT_MARKER = "<!-- quality-report -->";

const ROWS: { metric: keyof QualityMetrics; label: string; unit: "%" | ""; threshold: string }[] = [
    {
        metric: "lineCoveragePercent",
        label: "Couverture (lignes)",
        unit: "%",
        threshold: `≥ ${QUALITY_GATE.minLineCoveragePercent} %`,
    },
    {
        metric: "functionCoveragePercent",
        label: "Couverture (fonctions)",
        unit: "%",
        threshold: "-",
    },
    {
        metric: "duplicationPercent",
        label: "Duplication",
        unit: "%",
        threshold: `≤ ${QUALITY_GATE.maxDuplicationPercent} %`,
    },
    {
        metric: "securityFindings",
        label: "Failles (Semgrep)",
        unit: "",
        threshold: `≤ ${QUALITY_GATE.maxSecurityFindings}`,
    },
    { metric: "unusedCode", label: "Code mort (knip)", unit: "", threshold: "-" },
];

export function renderMarkdown(report: QualityReport, base: QualityMetrics | null): string {
    const conditions = evaluateGate(report.metrics);
    const status = report.passed ? "✅ Quality gate OK" : "❌ Quality gate en échec";
    const lines = [
        PR_COMMENT_MARKER,
        `## Qualité du code : ${status}`,
        "",
        "| Métrique | dev | Cette branche | Seuil | |",
        "| --- | --- | --- | --- | --- |",
    ];
    for (const { metric, label, unit, threshold } of ROWS) {
        const condition = conditions.find((c) => c.metric === metric);
        const icon = condition ? (condition.passed ? "✅" : "❌") : "";
        const baseValue = base ? formatMetric(base[metric], unit) : "-";
        lines.push(
            `| ${label} | ${baseValue} | ${formatMetric(report.metrics[metric], unit)} | ${threshold} | ${icon} |`,
        );
    }
    if (!base)
        lines.push(
            "",
            "_Pas de référence `dev` : première exécution sur `dev`, ou branche `quality-badges` inaccessible (voir les logs du job)._",
        );
    lines.push(
        "",
        "Rapports détaillés (couverture, duplication, Semgrep, knip) : artefact `quality` du run.",
    );
    return `${lines.join("\n")}\n`;
}
