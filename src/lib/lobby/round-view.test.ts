import { describe, expect, it } from "vitest";
import type { PhaseChange, PhaseRound } from "@/lib/ws/protocol";
import { deriveRoundView, imitatingMaxSeconds, imitatingRoundId } from "./round-view";

const round = (overrides: Partial<PhaseRound> = {}): PhaseRound => ({
    id: "r1",
    index: 0,
    total: 3,
    rule: "echo",
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: null,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    revealedTotal: null,
    scores: {},
    ...overrides,
});

const phase = (
    name: PhaseChange["phase"],
    roundOverrides?: Partial<PhaseRound>,
    deadline: number | null = null,
): PhaseChange => ({ phase: name, round: round(roundOverrides), deadline });

describe("deriveRoundView", () => {
    it("exposes only the loading round while loading", () => {
        const view = deriveRoundView(phase("loading"), "me");
        expect(view.loadingRound?.id).toBe("r1");
        expect(view.listeningRound).toBeNull();
        expect(view.isIntermissionPhase).toBe(false);
    });

    it("preloads the round sound from the wheel on, but loads it only in loading", () => {
        const wheel = deriveRoundView(phase("wheel"), "me");
        expect(wheel.preloadRound?.id).toBe("r1");
        expect(wheel.loadingRound).toBeNull();
        expect(wheel.isIntermissionPhase).toBe(false);

        const loading = deriveRoundView(phase("loading"), "me");
        expect(loading.preloadRound?.id).toBe("r1");
    });

    it("treats a skipped player as out of the listening round", () => {
        const view = deriveRoundView(phase("listening", { skippedIds: ["me"] }), "me");
        expect(view.skippedFromRound).toBe(true);
        expect(view.listeningRound).toBeNull();
    });

    it("exposes the listening round to a player that is not skipped", () => {
        const view = deriveRoundView(phase("listening", { skippedIds: ["other"] }), "me");
        expect(view.skippedFromRound).toBe(false);
        expect(view.listeningRound?.id).toBe("r1");
    });

    it("finds the player revealed after the current one", () => {
        const view = deriveRoundView(
            phase("reveal", { revealOrder: ["a", "b", "c"], revealedPlayerId: "a" }),
            "me",
        );
        expect(view.revealRound?.id).toBe("r1");
        expect(view.nextRevealedId).toBe("b");
    });

    it("has no next revealed player after the last one", () => {
        const view = deriveRoundView(
            phase("reveal", { revealOrder: ["a", "b"], revealedPlayerId: "b" }),
            "me",
        );
        expect(view.nextRevealedId).toBeUndefined();
    });

    it("finds the player revealed before the current one", () => {
        const view = deriveRoundView(
            phase("reveal", { revealOrder: ["a", "b", "c"], revealedPlayerId: "b" }),
            "me",
        );
        expect(view.previousRevealedId).toBe("a");
    });

    it("has no previous revealed player before the first one", () => {
        const view = deriveRoundView(
            phase("reveal", { revealOrder: ["a", "b"], revealedPlayerId: "a" }),
            "me",
        );
        expect(view.previousRevealedId).toBeNull();
    });

    it("flags the phases between rounds as intermission", () => {
        expect(deriveRoundView(phase("results"), "me").isIntermissionPhase).toBe(true);
        expect(deriveRoundView(phase("imitating"), "me").isIntermissionPhase).toBe(false);
        expect(deriveRoundView(null, "me").isIntermissionPhase).toBe(false);
    });

    it("keeps the imitating deadline only while imitating", () => {
        expect(deriveRoundView(phase("imitating", {}, 1234), "me").imitatingDeadline).toBe(1234);
        expect(deriveRoundView(phase("results", {}, 1234), "me").imitatingDeadline).toBeNull();
    });
});

describe("imitatingRoundId", () => {
    it("returns the round id during imitation only", () => {
        expect(imitatingRoundId(phase("imitating"))).toBe("r1");
        expect(imitatingRoundId(phase("listening"))).toBeUndefined();
        expect(imitatingRoundId(null)).toBeUndefined();
    });
});

describe("imitatingMaxSeconds", () => {
    it("caps the take at the sound duration when it is known", () => {
        expect(imitatingMaxSeconds(4, 15)).toBe(4);
        expect(imitatingMaxSeconds(20, 15)).toBe(15);
    });

    it("falls back to the deadline duration", () => {
        expect(imitatingMaxSeconds(null, 15)).toBe(15);
    });
});
