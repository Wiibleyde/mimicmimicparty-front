import { describe, expect, it } from "vitest";
import { modeStartBlocker } from "./game-modes";

describe("modeStartBlocker", () => {
    it("blocks the telephone below 3 players", () => {
        expect(modeStartBlocker("telephone", 2)).toMatch(/au moins 3 joueurs/);
        expect(modeStartBlocker("telephone", 3)).toBeNull();
    });

    it("leaves the classic minimum to the usual start checks", () => {
        expect(modeStartBlocker("classic", 2)).toBeNull();
    });
});
