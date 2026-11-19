import { describe, expect, it } from "vitest";
import { parseJscpd, parseKnip, parseLcov, parseSemgrep } from "./parsers.ts";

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
