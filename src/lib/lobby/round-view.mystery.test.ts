import { describe, expect, it } from "vitest";
import type { PhaseChange, PhaseMystery, PhaseRound } from "@/lib/ws/protocol";
import { deriveRoundView } from "./round-view";

const mystery: PhaseMystery = {
    imitatorId: "imi",
    choices: null,
    guessedIds: [],
    ownChoice: null,
    takeUrl: null,
    answer: null,
    guesses: null,
    points: null,
};

const phase = (
    name: PhaseChange["phase"],
    imitatorView: boolean,
    rule: PhaseRound["rule"] = "echo",
): PhaseChange => ({
    phase: name,
    deadline: null,
    round: {
        id: "r1",
        index: 0,
        total: 3,
        rule,
        soundId: imitatorView ? "s1" : null,
        soundUrl: imitatorView ? "/sounds/s1/playback.mp3" : null,
        startAt: null,
        skippedIds: [],
        revealOrder: [],
        revealedPlayerId: null,
        takeUrl: null,
        revealedScore: null,
        revealedTotal: null,
        scores: {},
        mode: "mystery",
        chain: null,
        vote: null,
        mystery,
    },
});

describe("deriveRoundView in mystery", () => {
    it("lets the imitator preload, load and listen to the secret sound", () => {
        expect(deriveRoundView(phase("wheel", true), "imi").preloadRound?.soundId).toBe("s1");
        expect(deriveRoundView(phase("loading", true), "imi").loadingRound?.soundId).toBe("s1");
        const listening = deriveRoundView(phase("listening", true), "imi");
        expect(listening.listeningRound?.soundId).toBe("s1");
        expect(listening.mysteryWaiting).toBe(false);
    });

    it("makes the guessers wait without loading anything until the guess", () => {
        expect(deriveRoundView(phase("wheel", false), "bob").preloadRound).toBeNull();
        for (const name of ["loading", "listening", "imitating"] as const) {
            const view = deriveRoundView(phase(name, false), "bob");
            expect(view.mysteryWaiting).toBe(true);
            expect(view.loadingRound).toBeNull();
            expect(view.listeningRound).toBeNull();
        }
    });

    it("does not treat the guess as an intermission", () => {
        const view = deriveRoundView(phase("guessing", false), "bob");
        expect(view.isIntermissionPhase).toBe(false);
        expect(view.mysteryWaiting).toBe(false);
    });

    it("loads and plays the secret sound without sabotage when the wheel is off", () => {
        expect(deriveRoundView(phase("loading", true, null), "imi").loadingRound?.rule).toBeNull();
        expect(deriveRoundView(phase("listening", true, null), "imi").listeningRound).toMatchObject(
            { soundId: "s1", rule: null },
        );
    });
});
