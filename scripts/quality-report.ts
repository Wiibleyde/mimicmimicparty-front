import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { renderBadges } from "./quality-report/badges.ts";
import { collectBaseMetrics, collectMetrics } from "./quality-report/collect.ts";
import { evaluateGate } from "./quality-report/gate.ts";
import { renderMarkdown } from "./quality-report/markdown.ts";
import type { QualityReport } from "./quality-report/types.ts";

const REPORTS_DIR = "reports";

async function write(path: string, content: string) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
}

export async function main(dir = REPORTS_DIR): Promise<number> {
    const metrics = await collectMetrics(dir);
    const report: QualityReport = {
        metrics,
        passed: evaluateGate(metrics).every((condition) => condition.passed),
    };
    const base = await collectBaseMetrics(dir);

    await write(join(dir, "quality.json"), `${JSON.stringify(report, null, 2)}\n`);
    await write(join(dir, "quality.md"), renderMarkdown(report, base));
    for (const [name, svg] of Object.entries(renderBadges(report)))
        await write(join(dir, "badges", name), svg);

    console.log(`Quality gate ${report.passed ? "OK" : "en échec"} : ${JSON.stringify(metrics)}`);
    return report.passed ? 0 : 1;
}

if (import.meta.main) {
    process.exitCode = await main();
}
