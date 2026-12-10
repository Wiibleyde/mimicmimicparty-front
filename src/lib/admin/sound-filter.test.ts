import { describe, expect, it } from "vitest";
import { NO_FILTERS, soundQuery } from "./sound-filter";

describe("soundQuery", () => {
    it("n'envoie aucun filtre par défaut", () => {
        expect(soundQuery(NO_FILTERS, 1)).toEqual({
            page: 1,
            active: undefined,
            category: undefined,
            packId: undefined,
        });
    });

    it("traduit l'état et les sélecteurs", () => {
        expect(soundQuery({ state: "inactive", category: "animaux", packId: "p1" }, 3)).toEqual({
            page: 3,
            active: false,
            category: "animaux",
            packId: "p1",
        });
        expect(soundQuery({ ...NO_FILTERS, state: "active" }, 1).active).toBe(true);
    });
});
