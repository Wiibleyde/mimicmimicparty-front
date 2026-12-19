import { describe, expect, it } from "vitest";
import { GAME_MODES, gameModeInfo, modeDefaultRounds, modeStartBlocker } from "./game-modes";
import { DEFAULT_ROUNDS } from "./rounds";

describe("GAME_MODES", () => {
    it("lists every mode of the protocol once, all playable", () => {
        expect(GAME_MODES.map(({ id }) => id)).toEqual([
            "classic",
            "telephone",
            "mystery",
            "public_vote",
        ]);
        expect(GAME_MODES.every(({ playable }) => playable)).toBe(true);
    });

    it("finds the label of a mode", () => {
        expect(gameModeInfo("mystery")).toMatchObject({ id: "mystery", label: "Son mystère" });
    });
});

describe("modeDefaultRounds", () => {
    it("gives each mode the rounds of its back counterpart", () => {
        expect(modeDefaultRounds("telephone")).toBe(2);
        expect(modeDefaultRounds("classic")).toBe(DEFAULT_ROUNDS);
    });
});

describe("modeStartBlocker", () => {
    it("blocks the telephone below 3 players", () => {
        expect(modeStartBlocker("telephone", 2)).toMatch(/au moins 3 joueurs/);
        expect(modeStartBlocker("telephone", 3)).toBeNull();
    });

    it("blocks the public vote for a player alone", () => {
        expect(modeStartBlocker("public_vote", 1)).toMatch(/au moins 2 joueurs/);
        expect(modeStartBlocker("public_vote", 2)).toBeNull();
    });

    it("blocks the mystery sound below 3 players", () => {
        expect(modeStartBlocker("mystery", 2)).toBe(
            "Impossible de lancer : il faut au moins 3 joueurs pour le mode Son mystère.",
        );
        expect(modeStartBlocker("mystery", 3)).toBeNull();
    });

    it("leaves the classic minimum to the usual start checks", () => {
        expect(modeStartBlocker("classic", 2)).toBeNull();
    });
});
