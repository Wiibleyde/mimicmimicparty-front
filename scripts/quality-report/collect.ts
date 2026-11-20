import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseJscpd, parseKnip, parseLcov, parseSemgrep } from "./parsers.ts";
import type { QualityMetrics, QualityReport } from "./types.ts";

async function readReport<T>(path: string, parse: (content: string) => T): Promise<T | null> {
    let content: string;
    try {
        content = await readFile(path, "utf8");
    } catch {
        console.warn(`Rapport manquant : ${path}`);
        return null;
    }
    try {
        return parse(content);
    } catch (error) {
        console.warn(`Rapport illisible : ${path} (${error})`);
        return null;
    }
}

export async function collectMetrics(dir: string): Promise<QualityMetrics> {
    const coverage = await readReport(join(dir, "coverage/lcov.info"), parseLcov);
    return {
        lineCoveragePercent: coverage?.lineCoveragePercent ?? null,
        functionCoveragePercent: coverage?.functionCoveragePercent ?? null,
        duplicationPercent: await readReport(join(dir, "jscpd/jscpd-report.json"), (content) =>
            parseJscpd(JSON.parse(content)),
        ),
        securityFindings: await readReport(join(dir, "semgrep.json"), (content) =>
            parseSemgrep(JSON.parse(content)),
        ),
        unusedCode: await readReport(join(dir, "knip.json"), (content) =>
            parseKnip(JSON.parse(content)),
        ),
    };
}

export function collectBaseMetrics(dir: string): Promise<QualityMetrics | null> {
    return readReport(
        join(dir, "base/quality.json"),
        (content) => (JSON.parse(content) as QualityReport).metrics,
    );
}
