import { formatMetric } from "./format-metric.ts";
import { evaluateGate } from "./gate.ts";
import type { QualityMetrics, QualityReport } from "./types.ts";

const BADGE_COLORS = { green: "#2ea043", red: "#cf222e", grey: "#6e7781" };

const BADGE_HEIGHT = 20;
const BADGE_CHAR_WIDTH = 7;
const BADGE_PADDING = 10;

function escapeXml(text: string): string {
    return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function renderBadge(label: string, message: string, color: keyof typeof BADGE_COLORS) {
    const labelWidth = label.length * BADGE_CHAR_WIDTH + BADGE_PADDING;
    const messageWidth = message.length * BADGE_CHAR_WIDTH + BADGE_PADDING;
    const width = labelWidth + messageWidth;
    const text = { label: escapeXml(label), message: escapeXml(message) };
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${BADGE_HEIGHT}" role="img" aria-label="${text.label}: ${text.message}">
<title>${text.label}: ${text.message}</title>
<rect width="${labelWidth}" height="${BADGE_HEIGHT}" fill="#555"/>
<rect x="${labelWidth}" width="${messageWidth}" height="${BADGE_HEIGHT}" fill="${BADGE_COLORS[color]}"/>
<g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11">
<text x="${labelWidth / 2}" y="14">${text.label}</text>
<text x="${labelWidth + messageWidth / 2}" y="14">${text.message}</text>
</g>
</svg>
`;
}

export function renderBadges(report: QualityReport): Record<string, string> {
    const conditions = evaluateGate(report.metrics);
    const colorOf = (metric: keyof QualityMetrics) =>
        report.metrics[metric] === null
            ? "grey"
            : conditions.find((c) => c.metric === metric)?.passed
              ? "green"
              : "red";
    return {
        "quality-gate.svg": renderBadge(
            "quality gate",
            report.passed ? "passed" : "failed",
            report.passed ? "green" : "red",
        ),
        "coverage.svg": renderBadge(
            "coverage",
            formatMetric(report.metrics.lineCoveragePercent, "%"),
            colorOf("lineCoveragePercent"),
        ),
        "duplication.svg": renderBadge(
            "duplication",
            formatMetric(report.metrics.duplicationPercent, "%"),
            colorOf("duplicationPercent"),
        ),
    };
}
