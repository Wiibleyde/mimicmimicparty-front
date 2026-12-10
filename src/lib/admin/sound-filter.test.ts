import { describe, expect, it } from "vitest";
import type { AdminSound } from "@/lib/api/admin-sounds";
import { filterLabel, filterSounds } from "./sound-filter";

const sound = (id: string, active: boolean): AdminSound => ({
    id,
    name: id,
    aliases: [],
    category: null,
    durationMs: 1000,
    featuresVersion: 1,
    active,
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

const SOUNDS = [sound("a", true), sound("b", false), sound("c", true)];

describe("filterSounds", () => {
    it("garde tout avec le filtre all", () => {
        expect(filterSounds(SOUNDS, "all")).toHaveLength(3);
    });

    it("sépare actifs et désactivés", () => {
        expect(filterSounds(SOUNDS, "active").map((s) => s.id)).toEqual(["a", "c"]);
        expect(filterSounds(SOUNDS, "inactive").map((s) => s.id)).toEqual(["b"]);
    });
});

describe("filterLabel", () => {
    it("affiche le libellé et le compte", () => {
        expect(filterLabel("all", SOUNDS)).toBe("Tous · 3");
        expect(filterLabel("inactive", SOUNDS)).toBe("Désactivés · 1");
    });
});
