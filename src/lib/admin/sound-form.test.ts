import { describe, expect, it } from "vitest";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { parseAliases, soundDurationLabel, soundFormValues, soundPatch } from "./sound-form";

const SOUND: AdminSound = {
    id: "1",
    name: "Chèvre",
    aliases: ["Bêêê"],
    category: "animaux",
    durationMs: 3200,
    featuresVersion: 1,
    active: true,
    packs: [],
    playbackUrl: "/sounds/1/playback.mp3",
};

describe("parseAliases", () => {
    it("coupe sur les virgules, trim et dédoublonne", () => {
        expect(parseAliases(" a, b ,a,, ")).toEqual(["a", "b"]);
    });
});

describe("soundPatch", () => {
    it("est vide sans modification", () => {
        expect(soundPatch(SOUND, soundFormValues(SOUND))).toEqual({});
    });

    it("ne contient que les champs modifiés", () => {
        const values = { ...soundFormValues(SOUND), name: " Bouc ", category: "" };
        expect(soundPatch(SOUND, values)).toEqual({ name: "Bouc", category: null });
    });
});

describe("soundDurationLabel", () => {
    it("affiche les secondes avec une virgule", () => {
        expect(soundDurationLabel(SOUND)).toBe("3,2 s");
    });
});
