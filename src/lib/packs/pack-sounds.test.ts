import { describe, expect, it } from "vitest";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { addSound, moveSound, removeSound, searchSounds } from "./pack-sounds";

const sound = (id: string, name: string, aliases: string[] = []): AdminSound => ({
    id,
    name,
    aliases,
    category: null,
    durationMs: 1000,
    featuresVersion: 1,
    active: true,
    packs: [],
    playbackUrl: "",
});

describe("pack sounds", () => {
    it("déplace un son d'un cran sans sortir de la liste", () => {
        expect(moveSound(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
        expect(moveSound(["a", "b", "c"], 1, 1)).toEqual(["a", "c", "b"]);
        expect(moveSound(["a", "b"], 0, -1)).toEqual(["a", "b"]);
        expect(moveSound(["a", "b"], 1, 1)).toEqual(["a", "b"]);
    });

    it("ajoute à la fin sans doublon et retire", () => {
        expect(addSound(["a"], "b")).toEqual(["a", "b"]);
        expect(addSound(["a"], "a")).toEqual(["a"]);
        expect(removeSound(["a", "b"], "a")).toEqual(["b"]);
    });

    it("cherche par nom ou alias sans accent ni casse, hors sons déjà présents", () => {
        const sounds = [
            sound("1", "Chèvre", ["bêlement"]),
            sound("2", "Klaxon"),
            sound("3", "Chat"),
        ];
        expect(searchSounds(sounds, "CHEVRE", []).map((s) => s.id)).toEqual(["1"]);
        expect(searchSounds(sounds, "belement", []).map((s) => s.id)).toEqual(["1"]);
        expect(searchSounds(sounds, "ch", ["3"]).map((s) => s.id)).toEqual(["1"]);
        expect(searchSounds(sounds, "", ["2"]).map((s) => s.id)).toEqual(["1", "3"]);
    });
});
