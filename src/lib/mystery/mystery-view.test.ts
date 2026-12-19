import { describe, expect, it } from "vitest";
import type { PhaseMystery } from "@/lib/ws/protocol";
import {
    answerRows,
    guessProgress,
    isImitator,
    mysteryAnswerTitle,
    waitingHeadline,
} from "./mystery-view";

const mystery = (overrides: Partial<PhaseMystery> = {}): PhaseMystery => ({
    imitatorId: "imi",
    choices: ["Tracteur", "Chèvre", "Moustique"],
    guessedIds: [],
    ownChoice: null,
    takeUrl: null,
    answer: null,
    guesses: null,
    points: null,
    ...overrides,
});
const nameOf = (id: string) => id.toUpperCase();

describe("mystery view", () => {
    it("tells who imitates and what they are doing", () => {
        expect(isImitator(mystery(), "imi")).toBe(true);
        expect(isImitator(mystery(), "bob")).toBe(false);
        expect(waitingHeadline(mystery(), "listening", nameOf)).toBe("IMI écoute le son mystère");
        expect(waitingHeadline(mystery(), "imitating", nameOf)).toBe("IMI imite le son mystère");
    });

    it("lists the imitator then the guessers by points, with their answer", () => {
        const results = mystery({
            answer: 1,
            guesses: { bob: 1, carol: 0 },
            points: { imi: 33, bob: 90, carol: 0, dan: 0 },
        });

        expect(mysteryAnswerTitle(results)).toBe("C'était « Chèvre » !");
        expect(answerRows(results, nameOf)).toEqual([
            { playerId: "imi", name: "IMI", detail: "A imité le son", found: null, points: 33 },
            { playerId: "bob", name: "BOB", detail: "Chèvre", found: true, points: 90 },
            { playerId: "carol", name: "CAROL", detail: "Tracteur", found: false, points: 0 },
            { playerId: "dan", name: "DAN", detail: "Pas de réponse", found: false, points: 0 },
        ]);
    });

    it("counts only the guessers still in the room", () => {
        const guessing = mystery({ guessedIds: ["gone", "bob"] });

        expect(guessProgress(guessing, ["imi", "bob", "carol"])).toEqual({ answered: 1, total: 2 });
        expect(guessProgress(guessing, ["bob", "carol"])).toEqual({ answered: 1, total: 2 });
    });

    it("has no answer before the results", () => {
        expect(mysteryAnswerTitle(mystery())).toBeNull();
    });
});
