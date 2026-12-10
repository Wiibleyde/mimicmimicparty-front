import { describe, expect, it } from "vitest";
import type { PhaseChain } from "@/lib/ws/protocol";
import { chainLink } from "@/test/chain-links";
import { chainRevealAudio } from "./chain-reveal";

const nameOf = (playerId: string) => (playerId === "a" ? "Alice" : "Bob");
const chain: PhaseChain = {
    activePlayerId: null,
    sourceUrl: null,
    links: [
        chainLink("a", { status: "done" }),
        chainLink("b", { status: "done", sourcePlayerId: "a" }),
    ],
};
const round = (takeUrl: string | null) => ({
    soundUrl: "/sounds/s1/playback.mp3",
    takeUrl,
    revealOrder: ["a", "b"],
});

describe("chainRevealAudio", () => {
    it("plays the original before the first revealed take", () => {
        expect(chainRevealAudio(round("/takes/a.mp3"), chain, "a", nameOf)).toEqual({
            sourceLabel: "le son original",
            autoplayUrls: ["/sounds/s1/playback.mp3", "/takes/a.mp3"],
        });
    });

    it("plays only the take for the next links", () => {
        expect(chainRevealAudio(round("/takes/b.mp3"), chain, "b", nameOf)).toEqual({
            sourceLabel: "la prise de Alice",
            autoplayUrls: ["/takes/b.mp3"],
        });
    });

    it("skips a take the server did not keep", () => {
        expect(chainRevealAudio(round(null), chain, "b", nameOf).autoplayUrls).toEqual([]);
    });
});
