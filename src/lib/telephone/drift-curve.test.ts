import { describe, expect, it } from "vitest";
import { chainLink } from "@/test/chain-links";
import { driftCurve } from "./drift-curve";

describe("driftCurve", () => {
    it("starts at the original and follows each revealed link in chain order", () => {
        const links = [
            chainLink("a", { status: "done", originalScore: 80 }),
            chainLink("b", { status: "missed" }),
            chainLink("c", { status: "done", originalScore: 50 }),
        ];

        expect(driftCurve(links, ["a", "c"], 200, 100)).toEqual([
            { playerId: null, score: 100, x: 0, y: 0 },
            { playerId: "a", score: 80, x: 100, y: 20 },
            { playerId: "c", score: 50, x: 200, y: 50 },
        ]);
    });

    it("keeps the x axis sized for every link to reveal while the reveal goes on", () => {
        const links = [
            chainLink("a", { status: "done", originalScore: 80 }),
            chainLink("b", { status: "done" }),
            chainLink("c", { status: "done" }),
            chainLink("d", { status: "done" }),
        ];

        expect(driftCurve(links, ["a", "b", "c", "d"], 300, 100).map(({ x }) => x)).toEqual([
            0, 75,
        ]);
    });

    it("does not leave room for a successful link whose player left before the reveal", () => {
        const links = [
            chainLink("a", { status: "done", originalScore: 80 }),
            chainLink("b", { status: "done" }),
        ];

        expect(driftCurve(links, ["a"], 300, 100).map(({ x }) => x)).toEqual([0, 300]);
    });

    it("draws only the original when no link succeeded", () => {
        expect(driftCurve([chainLink("a", { status: "missed" })], [], 300, 100)).toEqual([
            { playerId: null, score: 100, x: 0, y: 0 },
        ]);
    });
});
