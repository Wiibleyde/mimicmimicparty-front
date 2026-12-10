import { describe, expect, it } from "vitest";
import { isSubmissionRefusal, replayErrorMessage, startErrorMessage } from "./error-messages";

describe("startErrorMessage", () => {
    it("explains known start errors", () => {
        expect(startErrorMessage("NOT_HOST", "")).toBe("Seul l'hôte peut lancer la partie.");
        expect(startErrorMessage("PLAYERS_NOT_READY", "")).toBe(
            "Tous les joueurs ne sont pas encore prêts.",
        );
    });

    it("advises adding packs only when the host chose packs", () => {
        expect(
            startErrorMessage("NOT_ENOUGH_SOUNDS", "Pas assez de sons dans les packs choisis."),
        ).toBe(
            "Pas assez de sons dans les packs choisis. Réduis le nombre de manches ou ajoute des packs.",
        );
        expect(startErrorMessage("NOT_ENOUGH_SOUNDS", "Pas assez de sons dans le catalogue.")).toBe(
            "Pas assez de sons dans le catalogue. Réduis le nombre de manches.",
        );
    });

    it("explains refused packs", () => {
        expect(startErrorMessage("PACK_UNAVAILABLE", "")).toContain("plus disponible");
        expect(startErrorMessage("PACK_LOCKED", "")).toContain("payant");
    });

    it("shows the server's minimum of players, which depends on the mode", () => {
        const message = "Il faut au moins 3 joueurs pour ce mode de jeu";
        expect(startErrorMessage("NOT_ENOUGH_PLAYERS", message)).toBe(message);
    });

    it("ignores unrelated codes", () => {
        expect(startErrorMessage("INVALID_JSON", "")).toBeUndefined();
    });
});

describe("replayErrorMessage", () => {
    it("explains known replay errors only", () => {
        expect(replayErrorMessage("INVALID_PHASE")).toBe("La partie n'est plus terminée.");
        expect(replayErrorMessage("PLAYERS_NOT_READY")).toBeUndefined();
    });
});

describe("isSubmissionRefusal", () => {
    it("flags the codes that refuse an imitation", () => {
        expect(isSubmissionRefusal("PLAYER_SKIPPED")).toBe(true);
        expect(isSubmissionRefusal("NOT_YOUR_TURN")).toBe(true);
        expect(isSubmissionRefusal("NOT_HOST")).toBe(false);
    });
});
