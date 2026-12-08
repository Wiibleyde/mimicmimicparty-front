import { describe, expect, it } from "vitest";
import { renderBadge } from "./badges.ts";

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
