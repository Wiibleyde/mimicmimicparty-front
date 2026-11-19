import { describe, expect, it } from "vitest";
import { PR_COMMENT_MARKER, renderMarkdown } from "./markdown.ts";
import { passing } from "./passing-metrics.ts";

describe("renderMarkdown", () => {
    it("commence par le marqueur du commentaire et compare à dev", () => {
        const markdown = renderMarkdown(
            { metrics: passing, passed: true },
            { ...passing, lineCoveragePercent: 88.25 },
        );
        expect(markdown.startsWith(PR_COMMENT_MARKER)).toBe(true);
        expect(markdown).toContain("Quality gate OK");
        expect(markdown).toContain("| Couverture (lignes) | 88.3 % | 92.0 % | ≥ 40 % | ✅ |");
    });

    it("affiche n/a pour un rapport manquant et - sans base", () => {
        const markdown = renderMarkdown(
            { metrics: { ...passing, securityFindings: null }, passed: false },
            null,
        );
        expect(markdown).toContain("Quality gate en échec");
        expect(markdown).toContain("| Failles (Semgrep) | - | n/a | ≤ 0 | ❌ |");
        expect(markdown).toContain("Pas de référence `dev`");
    });

    it("n'affiche pas d'avertissement quand la référence existe", () => {
        expect(renderMarkdown({ metrics: passing, passed: true }, passing)).not.toContain(
            "Pas de référence",
        );
    });
});
