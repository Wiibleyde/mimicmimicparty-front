import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { main } from "./quality-report.ts";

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
