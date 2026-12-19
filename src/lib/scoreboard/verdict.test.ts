import { describe, expect, it } from "vitest";
import { verdictOf } from "@/lib/scoreboard/verdict";

describe("verdictOf", () => {
    it.each([
        [100, "Imitation bluffante !", "/blob/win.svg"],
        [85, "Imitation bluffante !", "/blob/win.svg"],
        [84.9, "Belle imitation", "/blob/win.svg"],
        [70, "Belle imitation", "/blob/win.svg"],
        [50, "Pas mal du tout", "/blob/ready.svg"],
        [30, "On reconnaît à peine", "/blob/saboted.svg"],
        [29, "Ça ne ressemble à rien", "/blob/lost.svg"],
        [0, "Ça ne ressemble à rien", "/blob/lost.svg"],
    ])("scores %s as %s", (score, label, mascot) => {
        expect(verdictOf(score)).toMatchObject({ label, mascot });
    });

    it("falls back to the lowest verdict for a negative score", () => {
        expect(verdictOf(-5).label).toBe("Ça ne ressemble à rien");
    });
});
