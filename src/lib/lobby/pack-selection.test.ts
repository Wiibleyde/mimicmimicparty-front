import { describe, expect, it } from "vitest";
import { personalPack, sharedPack } from "@/test/personal-pack";
import { publicPack } from "@/test/public-pack";
import {
    isPackPlayable,
    MAX_GAME_PACKS,
    ownLobbyPack,
    packsLabel,
    sharedLobbyPack,
    togglePack,
    unknownPackIds,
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

describe("unknownPackIds", () => {
    it("keeps only the selected packs missing from the list", () => {
        expect(unknownPackIds([publicPack("a")], ["a", "gone"])).toEqual(["gone"]);
    });
});

describe("personal packs in the lobby", () => {
    it("labels the owner and counts only the active sounds", () => {
        expect(ownLobbyPack(personalPack({ soundIds: ["s1"], activeSoundCount: 0 }))).toMatchObject(
            { ownerLabel: "Ton pack", soundCount: 0 },
        );
        expect(sharedLobbyPack(sharedPack())).toMatchObject({
            ownerLabel: "Pack de Bob",
            soundCount: 4,
            accessType: "FREE",
        });
    });
});

describe("packsLabel", () => {
    it("pluralizes", () => {
        expect(packsLabel(1)).toBe("1 pack");
        expect(packsLabel(3)).toBe("3 packs");
    });
});
