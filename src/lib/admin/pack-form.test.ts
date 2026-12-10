import { describe, expect, it } from "vitest";
import type { AdminPack } from "@/lib/api/admin-packs";
import { packDirty, packDraft, packPatch, soundsChanged } from "./pack-form";

const PACK: AdminPack = {
    id: "p1",
    name: "Bureau",
    accessType: "FREE",
    published: false,
    soundIds: ["a", "b"],
    activeSoundCount: 2,
};

describe("pack form", () => {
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
