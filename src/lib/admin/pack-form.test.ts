import { describe, expect, it } from "vitest";
import type { AdminPack } from "@/lib/api/admin-packs";
import type { AdminSound } from "@/lib/api/admin-sounds";
import {
    activeSoundCount,
    packDirty,
    packDraft,
    packNameValid,
    packPatch,
    soundsChanged,
    visibleInShop,
} from "./pack-form";

const PACK: AdminPack = {
    id: "p1",
    name: "Bureau",
    accessType: "FREE",
    published: false,
    soundIds: ["a", "b"],
    activeSoundCount: 2,
};

const sound = (id: string, active: boolean): AdminSound => ({
    id,
    name: id,
    aliases: [],
    category: null,
    durationMs: 1000,
    featuresVersion: 1,
    active,
    packs: [],
    playbackUrl: "",
});

describe("pack form", () => {
    it("compte les sons actifs du brouillon via le catalogue", () => {
        const catalogue = [sound("a", true), sound("b", false), sound("c", true)];
        expect(activeSoundCount({ ...packDraft(PACK), soundIds: ["a", "b", "x"] }, catalogue)).toBe(
            1,
        );
    });

    it("n'affiche en boutique qu'un pack publié avec un son actif", () => {
        const catalogue = [sound("a", true), sound("b", false)];
        const published = { ...packDraft(PACK), published: true };
        expect(visibleInShop({ ...published, soundIds: ["a"] }, catalogue)).toBe(true);
        expect(visibleInShop({ ...published, soundIds: ["b"] }, catalogue)).toBe(false);
        expect(visibleInShop({ ...published, published: false, soundIds: ["a"] }, catalogue)).toBe(
            false,
        );
    });

    it("refuse un nom fait d'espaces", () => {
        expect(packNameValid("  ")).toBe(false);
        expect(packNameValid(" Bureau ")).toBe(true);
    });

    it("n'envoie que les champs modifiés", () => {
        const draft = { ...packDraft(PACK), name: " Open space ", published: true };
        expect(packPatch(PACK, draft)).toEqual({ name: "Open space", published: true });
    });

    it("détecte un changement d'ordre ou de contenu des sons", () => {
        expect(soundsChanged(PACK, packDraft(PACK))).toBe(false);
        expect(soundsChanged(PACK, { ...packDraft(PACK), soundIds: ["b", "a"] })).toBe(true);
        expect(soundsChanged(PACK, { ...packDraft(PACK), soundIds: ["a"] })).toBe(true);
    });

    it("n'est modifié qu'en cas de vrai changement", () => {
        expect(packDirty(PACK, packDraft(PACK))).toBe(false);
        expect(packDirty(PACK, { ...packDraft(PACK), accessType: "SHOP" })).toBe(true);
    });
});
