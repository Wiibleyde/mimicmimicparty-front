import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    evaluateGate,
    main,
    PR_COMMENT_MARKER,
    parseJscpd,
    parseKnip,
    parseLcov,
    parseSemgrep,
    type QualityMetrics,
    renderBadge,
    renderMarkdown,
} from "./quality-report.ts";

const passing: QualityMetrics = {
    lineCoveragePercent: 92,
    functionCoveragePercent: 90,
    duplicationPercent: 1,
    securityFindings: 0,
    unusedCode: 4,
};

describe("parseLcov", () => {
    it("additionne les lignes et fonctions de tous les fichiers", () => {
        const lcov = [
            "SF:src/a.ts",
            "FNF:4",
            "FNH:3",
            "LF:10",
            "LH:9",
            "end_of_record",
            "SF:src/b.ts",
            "FNF:0",
            "FNH:0",
            "LF:10",
            "LH:7",
            "end_of_record",
        ].join("\n");
        expect(parseLcov(lcov)).toEqual({ lineCoveragePercent: 80, functionCoveragePercent: 75 });
    });

    it("renvoie null sans ligne instrumentée", () => {
        expect(parseLcov("")).toEqual({ lineCoveragePercent: null, functionCoveragePercent: null });
    });
});

describe("parseurs de rapports", () => {
    it("jscpd : pourcentage de lignes dupliquées", () => {
        expect(parseJscpd({ statistics: { total: { percentage: 2.5 } } })).toBe(2.5);
    });

    it("Semgrep : ne compte que les sévérités ERROR et WARNING", () => {
        const results = ["ERROR", "WARNING", "INFO"].map((severity) => ({ extra: { severity } }));
        expect(parseSemgrep({ results })).toBe(2);
    });

    it("knip : compte chaque élément signalé, toutes catégories confondues", () => {
        const issues = [
            { file: "src/a.ts", exports: [{ name: "a" }, { name: "b" }], types: [], files: [] },
            { file: "package.json", devDependencies: [{ name: "x" }], exports: [] },
        ];
        expect(parseKnip({ issues })).toBe(3);
    });
});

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

describe("renderBadge", () => {
    it("produit un SVG avec le libellé et la valeur", () => {
        const svg = renderBadge("coverage", "92.0 %", "green");
        expect(svg).toContain("<svg");
        expect(svg).toContain("coverage: 92.0 %");
    });

    it("échappe les caractères XML", () => {
        const svg = renderBadge("a & b", "<1>", "green");
        expect(svg).toContain("a &#38; b");
        expect(svg).toContain("&#60;1&#62;");
        expect(svg).not.toContain("<1>");
    });
});

describe("main", () => {
    let dir = "";

    afterEach(async () => {
        await rm(dir, { recursive: true, force: true });
    });

    async function put(path: string, content: string) {
        await mkdir(dirname(join(dir, path)), { recursive: true });
        await writeFile(join(dir, path), content);
    }

    async function writeReports(semgrepSeverities: string[]) {
        dir = await mkdtemp(join(tmpdir(), "quality-report-"));
        await put("coverage/lcov.info", "LF:10\nLH:9\nFNF:2\nFNH:2\n");
        await put(
            "jscpd/jscpd-report.json",
            JSON.stringify({ statistics: { total: { percentage: 0.5 } } }),
        );
        await put(
            "semgrep.json",
            JSON.stringify({
                results: semgrepSeverities.map((severity) => ({ extra: { severity } })),
            }),
        );
        await put("knip.json", JSON.stringify({ issues: [] }));
    }

    it("écrit le rapport, le Markdown et les badges, et renvoie 0 si le gate passe", async () => {
        await writeReports([]);
        expect(await main(dir)).toBe(0);
        const report = JSON.parse(await readFile(join(dir, "quality.json"), "utf8"));
        expect(report).toEqual({
            metrics: {
                lineCoveragePercent: 90,
                functionCoveragePercent: 100,
                duplicationPercent: 0.5,
                securityFindings: 0,
                unusedCode: 0,
            },
            passed: true,
        });
        expect(await readFile(join(dir, "quality.md"), "utf8")).toContain("Quality gate OK");
        expect(await readFile(join(dir, "badges/coverage.svg"), "utf8")).toContain("90.0 %");
    });

    it("renvoie 1 si le gate échoue", async () => {
        await writeReports(["ERROR"]);
        expect(await main(dir)).toBe(1);
    });

    it("traite un rapport vide comme manquant et écrit quand même le rapport", async () => {
        await writeReports([]);
        await put("semgrep.json", "");
        expect(await main(dir)).toBe(1);
        const report = JSON.parse(await readFile(join(dir, "quality.json"), "utf8"));
        expect(report.metrics.securityFindings).toBeNull();
        expect(await readFile(join(dir, "quality.md"), "utf8")).toContain(
            "| Failles (Semgrep) | - | n/a |",
        );
    });
});
