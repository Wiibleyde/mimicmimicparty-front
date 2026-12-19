import { describe, expect, it } from "vitest";
import type { PhaseChain, PhaseChange, PhaseRound } from "@/lib/ws/protocol";
import { chainLink } from "@/test/chain-links";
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
    mode: "classic",
    chain: null,
    mystery: null,
    vote: null,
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
        expect(imitatingRoundId(phase("imitating"), "me")).toBe("r1");
        expect(imitatingRoundId(phase("listening"), "me")).toBeUndefined();
        expect(imitatingRoundId(null, "me")).toBeUndefined();
    });

    it("returns the round id only during the player's own turn of a chain", () => {
        const chain = { activePlayerId: "me", sourceUrl: null, links: [] };
        expect(imitatingRoundId(phase("imitating", { chain }), "me")).toBe("r1");
        expect(imitatingRoundId(phase("imitating", { chain }), "bob")).toBeUndefined();
    });
});

describe("imitatingMaxSeconds", () => {
    it("caps the take at the sound duration plus one second of reaction time", () => {
        expect(imitatingMaxSeconds(4, 15)).toBe(5);
        expect(imitatingMaxSeconds(20, 15)).toBe(15);
    });

    it("falls back to the deadline duration", () => {
        expect(imitatingMaxSeconds(null, 15)).toBe(15);
    });
});

describe("deriveRoundView in telephone mode", () => {
    const chain = (overrides: Partial<PhaseChain> = {}): PhaseChain => ({
        activePlayerId: "me",
        sourceUrl: "/sounds/s1/playback.mp3",
        links: [
            chainLink("a", { status: "done" }),
            chainLink("me", { sourcePlayerId: "a", status: "active" }),
        ],
        ...overrides,
    });
    const telephone = (
        name: PhaseChange["phase"],
        chainOverrides?: Partial<PhaseChain>,
        rule: PhaseRound["rule"] = "echo",
    ) => phase(name, { mode: "telephone", chain: chain(chainOverrides), rule });

    it("loads the previous take under its own cache key, without sabotage", () => {
        const sourceUrl = "/rooms/12345/rounds/r1/takes/a.mp3";
        const view = deriveRoundView(telephone("loading", { sourceUrl }), "me");

        expect(view.loadingRound).toEqual({
            id: "r1",
            soundId: "take:r1:a",
            soundUrl: sourceUrl,
            startAt: null,
            rule: null,
        });
        expect(view.preloadRound).toEqual(view.loadingRound);
        expect(view.showReferencePitch).toBe(false);
        expect(view.chainWaiting).toBe(false);
    });

    it("keeps the original sound, its id and the wheel rule for a link listening to it", () => {
        const links = chain().links.map((link) => ({ ...link, sourcePlayerId: null }));
        const view = deriveRoundView(telephone("listening", { links }), "me");

        expect(view.listeningRound).toMatchObject({ soundId: "s1", rule: "echo" });
        expect(view.showReferencePitch).toBe(true);
    });

    it("plays the original sound without sabotage when the wheel is off", () => {
        const links = chain().links.map((link) => ({ ...link, sourcePlayerId: null }));
        const view = deriveRoundView(telephone("listening", { links }, null), "me");

        expect(view.listeningRound).toMatchObject({ soundId: "s1", rule: null });
    });

    it("makes the other players wait without loading or playing anything", () => {
        for (const name of ["loading", "listening", "imitating"] as const) {
            const view = deriveRoundView(telephone(name, { activePlayerId: "a" }), "me");
            expect(view.chainWaiting).toBe(true);
            expect(view.preloadRound).toBeNull();
            expect(view.loadingRound).toBeNull();
            expect(view.listeningRound).toBeNull();
        }
    });

    it("shows the waiting screen, not the skipped screen, to a player who missed the load", () => {
        const view = deriveRoundView(
            phase("listening", {
                mode: "telephone",
                chain: chain({ activePlayerId: "a" }),
                skippedIds: ["me"],
            }),
            "me",
        );

        expect(view.skippedFromRound).toBe(false);
        expect(view.chainWaiting).toBe(true);
    });

    it("preloads nothing during the wheel, before any link starts", () => {
        const view = deriveRoundView(
            telephone("wheel", { activePlayerId: null, sourceUrl: null }),
            "me",
        );

        expect(view.preloadRound).toBeNull();
        expect(view.chainWaiting).toBe(false);
    });
});
