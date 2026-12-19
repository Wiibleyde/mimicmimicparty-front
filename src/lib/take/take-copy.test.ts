import { describe, expect, it } from "vitest";
import { takeHint, takeTitle } from "@/lib/take/take-copy";

const idle = {
    status: "idle",
    missed: false,
    starting: false,
    maxSeconds: 8,
    secondsToStart: null,
} as const;

describe("takeTitle", () => {
    it("follows the status", () => {
        expect(takeTitle("idle", false)).toBe("À toi de jouer !");
        expect(takeTitle("countdown", false)).toBe("Prépare-toi…");
        expect(takeTitle("recording", false)).toBe("On t'écoute !");
        expect(takeTitle("done", false)).toBe("Prise envoyée !");
    });

    it("says the time is over once the take is missed", () => {
        expect(takeTitle("idle", true)).toBe("Temps écoulé");
    });
});

describe("takeHint", () => {
    it("puts an error before everything else", () => {
        expect(takeHint({ ...idle, starting: true, errorMessage: "Micro refusé" })).toBe(
            "Micro refusé",
        );
    });

    it("asks for the mic permission while starting", () => {
        expect(takeHint({ ...idle, starting: true })).toMatch(/Autorise le micro/);
    });

    it("tells a missed take", () => {
        expect(takeHint({ ...idle, missed: true })).toMatch(/pas enregistré/);
    });

    it("waits for the others once the take is sent", () => {
        expect(takeHint({ ...idle, status: "done" })).toBe("On attend les autres joueurs.");
    });

    it("gives the recording limit", () => {
        expect(takeHint({ ...idle, status: "recording" })).toContain("8 s");
    });

    it("explains the countdown", () => {
        expect(takeHint({ ...idle, status: "countdown" })).toMatch(/fin du décompte/);
    });

    it("says it is too late once the time to start has run out", () => {
        expect(takeHint({ ...idle, secondsToStart: 0 })).toBe(
            "Trop tard pour commencer cette fois.",
        );
    });

    it("shows the time left to start only when a deadline runs", () => {
        expect(takeHint(idle)).not.toMatch(/Il te reste/);
        expect(takeHint({ ...idle, secondsToStart: 5 })).toMatch(/Il te reste 5 s\.$/);
    });
});
