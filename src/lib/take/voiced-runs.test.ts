import { describe, expect, it } from "vitest";
import { voicedRuns } from "./voiced-runs";

const points = (midis: (number | null)[]) => midis.map((midi, i) => ({ timeMs: i * 10, midi }));

describe("voicedRuns", () => {
    it("breaks runs on unvoiced frames and drops empty ones", () => {
        const runs = voicedRuns(points([null, 60, 61, null, null, 62, null]), (point) => point);

        expect(runs.map((run) => run.map((point) => point.midi))).toEqual([[60, 61], [62]]);
    });

    it("returns no run when nothing is voiced", () => {
        expect(voicedRuns(points([null, null]), (point) => point)).toEqual([]);
    });

    it("maps each voiced point", () => {
        expect(voicedRuns(points([60, null, 62]), (point) => point.timeMs)).toEqual([[0], [20]]);
    });
});
