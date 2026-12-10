import { describe, expect, it } from "vitest";
import type { PhaseChain } from "@/lib/ws/protocol";
import { chainLink } from "@/test/chain-links";
import { activeLinkHeadline, chainSteps, selfLinkHint } from "./chain-steps";

const NAMES: Record<string, string> = { a: "Alice", b: "Bob", c: "Chloé", d: "Dan" };
const nameOf = (playerId: string) => NAMES[playerId] ?? "Un joueur";

const chain: PhaseChain = {
    activePlayerId: "c",
    sourceUrl: "/rooms/12345/rounds/r1/takes/a.mp3",
    links: [
        chainLink("a", { status: "done" }),
        chainLink("b", { status: "missed", sourcePlayerId: "a" }),
        chainLink("c", { status: "active", sourcePlayerId: "a" }),
        chainLink("d"),
    ],
};

describe("chainSteps", () => {
    it("keeps the chain order and names what each started link listened to", () => {
        const steps = chainSteps(chain, "d", nameOf);

        expect(steps.map(({ name, status }) => [name, status])).toEqual([
            ["Alice", "done"],
            ["Bob", "missed"],
            ["Chloé", "active"],
            ["Dan", "waiting"],
        ]);
        expect(steps.map(({ sourceLabel }) => sourceLabel)).toEqual([
            "le son original",
            "la prise de Alice",
            "la prise de Alice",
            null,
        ]);
        expect(steps.map(({ isSelf }) => isSelf)).toEqual([false, false, false, true]);
    });
});

describe("activeLinkHeadline", () => {
    it("says what the active player listens to, then what they do", () => {
        expect(activeLinkHeadline(chain, "listening", nameOf)).toBe(
            "Chloé écoute la prise de Alice…",
        );
        expect(activeLinkHeadline(chain, "imitating", nameOf)).toBe("Chloé imite…");
        expect(activeLinkHeadline(chain, "loading", nameOf)).toBe("Chloé charge le son…");
    });

    it("waits for the chain without an active player", () => {
        expect(activeLinkHeadline({ ...chain, activePlayerId: null }, "loading", nameOf)).toBe(
            "La chaîne se prépare…",
        );
    });
});

describe("selfLinkHint", () => {
    it("counts the links still to play before the player", () => {
        const longChain = { ...chain, links: [...chain.links, chainLink("e")] };

        expect(selfLinkHint(chain, "d")).toBe("C'est bientôt ton tour.");
        expect(selfLinkHint(longChain, "e")).toBe("Ton tour arrive dans 2 maillons.");
    });

    it("tells a player whose link is over whether it counted", () => {
        expect(selfLinkHint(chain, "a")).toMatch(/Ta prise est envoyée/);
        expect(selfLinkHint(chain, "b")).toMatch(/Ton tour est passé/);
    });

    it("has nothing to say to a player outside the chain", () => {
        expect(selfLinkHint(chain, "spectator")).toBeNull();
    });
});
