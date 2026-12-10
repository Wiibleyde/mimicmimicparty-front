import { describe, expect, it } from "vitest";
import { GAME_MODES, gameModeInfo } from "./game-modes";

describe("GAME_MODES", () => {
    it("lists every mode of the protocol once, with only the classic one playable", () => {
        expect(GAME_MODES.map(({ id }) => id).sort()).toEqual([
            "classic",
            "mystery",
            "public_vote",
            "telephone",
        ]);
        expect(GAME_MODES.filter(({ playable }) => playable).map(({ id }) => id)).toEqual([
            "classic",
        ]);
    });

    it("finds the label of a mode", () => {
        expect(gameModeInfo("mystery").label).toBe("Son mystère");
    });
});
