import { describe, expect, it } from "vitest";
import type { PhaseChange, PhaseRound } from "@/lib/ws/protocol";
import { SUBMIT_MARGIN_MS, submissionRoundId, takeDeadline } from "./take-submission";

const round: PhaseRound = {
    id: "r1",
    index: 0,
    total: 3,
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: 1_000,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    scores: {},
};

const imitating = (overrides: Partial<PhaseRound> = {}): PhaseChange => ({
    phase: "imitating",
    round: { ...round, ...overrides },
    deadline: 20_000,
});

describe("takeDeadline", () => {
    it("ends the take before the end of the imitating phase", () => {
        expect(takeDeadline(20_000)).toBe(20_000 - SUBMIT_MARGIN_MS);
    });

    it("keeps no deadline without one", () => {
        expect(takeDeadline(null)).toBeNull();
    });
});

describe("submissionRoundId", () => {
    it("returns the round while imitating", () => {
        expect(submissionRoundId(imitating(), "p1")).toBe("r1");
    });

    it("returns nothing once the imitating phase is over", () => {
        expect(submissionRoundId({ ...imitating(), phase: "reveal" }, "p1")).toBeNull();
        expect(submissionRoundId(null, "p1")).toBeNull();
    });

    it("returns nothing for a player skipped from the round", () => {
        expect(submissionRoundId(imitating({ skippedIds: ["p1"] }), "p1")).toBeNull();
    });
});
