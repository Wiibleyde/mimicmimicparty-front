import { describe, expect, it } from "vitest";
import type { PhaseRound } from "@/lib/ws/protocol";
import { chainLink } from "@/test/chain-links";
import { wheelSubtitle } from "./wheel-subtitle";

const round = (overrides: Partial<PhaseRound>) =>
    ({ chain: null, mystery: null, ...overrides }) as PhaseRound;
const nameOf = (id: string) => id.toUpperCase();

describe("wheelSubtitle", () => {
    it("shows the chain order in the telephone", () => {
        const chain = {
            activePlayerId: null,
            sourceUrl: null,
            links: [chainLink("a"), chainLink("b")],
        };
        expect(wheelSubtitle(round({ chain }), nameOf)).toBe("Ordre de la chaîne : A → B");
    });

    it("names the imitator in the mystery sound", () => {
        const mystery = {
            imitatorId: "c",
            choices: null,
            guessedIds: [],
            ownChoice: null,
            takeUrl: null,
            answer: null,
            guesses: null,
            points: null,
        };
        expect(wheelSubtitle(round({ mystery }), nameOf)).toBe("C'est C qui imite.");
    });

    it("shows nothing in the classic mode", () => {
        expect(wheelSubtitle(round({}), nameOf)).toBeNull();
    });
});
