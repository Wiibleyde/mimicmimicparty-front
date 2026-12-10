import { describe, expect, it } from "vitest";
import { publicPack } from "@/test/public-pack";
import {
    isPackPlayable,
    MAX_GAME_PACKS,
    packsLabel,
    selectedPackNames,
    togglePack,
} from "./pack-selection";

describe("isPackPlayable", () => {
    it("refuses shop and empty packs", () => {
        expect(isPackPlayable(publicPack("a"))).toBe(true);
        expect(isPackPlayable(publicPack("b", { accessType: "SHOP" }))).toBe(false);
        expect(isPackPlayable(publicPack("c", { soundCount: 0 }))).toBe(false);
    });
});

describe("togglePack", () => {
    it("adds and removes a pack", () => {
        expect(togglePack(["a"], "b")).toEqual(["a", "b"]);
        expect(togglePack(["a", "b"], "a")).toEqual(["b"]);
    });

    it("refuses a pack past the limit", () => {
        const full = Array.from({ length: MAX_GAME_PACKS }, (_, i) => `p${i}`);
        expect(togglePack(full, "extra")).toEqual(full);
    });
});

describe("selectedPackNames", () => {
    it("ignores ids of packs that are no longer published", () => {
        const packs = [publicPack("a", { name: "Animaux" }), publicPack("b")];
        expect(selectedPackNames(packs, ["a", "gone"])).toEqual(["Animaux"]);
    });
});

describe("packsLabel", () => {
    it("pluralizes", () => {
        expect(packsLabel(1)).toBe("1 pack");
        expect(packsLabel(3)).toBe("3 packs");
    });
});
