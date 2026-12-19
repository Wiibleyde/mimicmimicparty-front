import { describe, expect, it } from "vitest";
import { packCoverColor } from "@/lib/packs/cover-color";
import { PLAYER_COLORS } from "@/lib/player-colors";

describe("packCoverColor", () => {
    it("gives the same color to the same name", () => {
        expect(packCoverColor("Animaux")).toBe(packCoverColor("Animaux"));
    });

    it("always picks a palette color, even for an empty name", () => {
        const classNames = PLAYER_COLORS.map(({ className }) => className);
        expect(classNames).toContain(packCoverColor(""));
        expect(classNames).toContain(packCoverColor("Éléphant 🐘"));
    });

    it("spreads different names over several colors", () => {
        const names = ["A", "B", "C", "D", "E"];
        expect(new Set(names.map(packCoverColor)).size).toBeGreaterThan(1);
    });
});
