import { describe, expect, it } from "vitest";
import type { FavoriteResults, PhaseChange, PhaseRound } from "@/lib/ws/protocol";
import {
    favoriteOfRound,
    gameFavoriteSummary,
    isFavoriteRefusal,
    roundFavoriteSummary,
} from "./favorites";

const NAMES: Record<string, string> = { p1: "Alice", p2: "Bob", p3: "Chloé" };
const nameOf = (playerId: string) => NAMES[playerId] ?? "Un joueur";

const round = { id: "r1" } as PhaseRound;
const atResults: PhaseChange = { phase: "results", round, deadline: null };
const results = (votes: Record<string, number>, roundId = "r1"): FavoriteResults => ({
    roundId,
    votes,
    totals: votes,
});

describe("favoriteOfRound", () => {
    it("keeps the choice of the current round only", () => {
        const choice = { roundId: "r1", playerId: "p2" };

        expect(favoriteOfRound(choice, "r1")).toBe("p2");
        expect(favoriteOfRound(choice, "r2")).toBeNull();
        expect(favoriteOfRound(null, "r1")).toBeNull();
    });
});

describe("roundFavoriteSummary", () => {
    it("names the most voted take of the round", () => {
        expect(roundFavoriteSummary(atResults, results({ p2: 2, p3: 1 }), nameOf)).toBe(
            "Coup de cœur de la manche : Bob (2 votes)",
        );
    });

    it("names every take tied for the most votes", () => {
        expect(roundFavoriteSummary(atResults, results({ p1: 1, p3: 1 }), nameOf)).toBe(
            "Coup de cœur de la manche : Alice et Chloé (1 vote)",
        );
    });

    it("says when nobody voted", () => {
        expect(roundFavoriteSummary(atResults, results({}), nameOf)).toBe(
            "Coup de cœur de la manche : aucun vote",
        );
    });

    it("ignores the votes of another round or phase", () => {
        expect(roundFavoriteSummary(atResults, results({ p2: 1 }, "r0"), nameOf)).toBeNull();
        expect(roundFavoriteSummary(atResults, null, nameOf)).toBeNull();
        expect(
            roundFavoriteSummary({ ...atResults, phase: "reveal" }, results({ p2: 1 }), nameOf),
        ).toBeNull();
    });
});

describe("gameFavoriteSummary", () => {
    it("names the favorite of the whole game", () => {
        const game = { roundId: "r2", votes: { p1: 1 }, totals: { p1: 1, p2: 3 } };

        expect(gameFavoriteSummary(game, nameOf)).toBe("Coup de cœur du public : Bob (3 votes)");
        expect(gameFavoriteSummary(null, nameOf)).toBeNull();
    });
});

describe("isFavoriteRefusal", () => {
    it("recognizes the refusals of a vote", () => {
        expect(isFavoriteRefusal("INVALID_FAVORITE")).toBe(true);
        expect(isFavoriteRefusal("INVALID_PHASE")).toBe(true);
        expect(isFavoriteRefusal("NOT_HOST")).toBe(false);
    });
});
