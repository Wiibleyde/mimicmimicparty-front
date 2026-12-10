import { describe, expect, it } from "vitest";
import type { PublicPack } from "@/lib/api/packs";
import {
    defaultPackSelection,
    isPackPlayable,
    MAX_GAME_PACKS,
    packsLabel,
    togglePack,
} from "./pack-selection";

const pack = (id: string, overrides: Partial<PublicPack> = {}): PublicPack => ({
    id,
    name: id,
    accessType: "FREE",
    soundCount: 4,
    ...overrides,
});

describe("isPackPlayable", () => {
    it("refuses shop and empty packs", () => {
        expect(isPackPlayable(pack("a"))).toBe(true);
        expect(isPackPlayable(pack("b", { accessType: "SHOP" }))).toBe(false);
        expect(isPackPlayable(pack("c", { soundCount: 0 }))).toBe(false);
    });
});

describe("defaultPackSelection", () => {
    it("selects every playable pack", () => {
        const packs = [pack("a"), pack("b", { accessType: "SHOP" }), pack("c")];
        expect(defaultPackSelection(packs)).toEqual(["a", "c"]);
    });

    it("stops at the server limit", () => {
        const packs = Array.from({ length: MAX_GAME_PACKS + 3 }, (_, i) => pack(`p${i}`));
        expect(defaultPackSelection(packs)).toHaveLength(MAX_GAME_PACKS);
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

describe("packsLabel", () => {
    it("pluralizes", () => {
        expect(packsLabel(1)).toBe("1 pack");
        expect(packsLabel(3)).toBe("3 packs");
    });
});
