import { describe, expect, it } from "vitest";
import { isSubmissionRefusal, replayErrorMessage, startErrorMessage } from "./error-messages";

describe("startErrorMessage", () => {
    it("explains known start errors", () => {
        expect(startErrorMessage("NOT_HOST", "")).toBe("Seul l'hôte peut lancer la partie.");
        expect(startErrorMessage("PLAYERS_NOT_READY", "")).toBe(
            "Tous les joueurs ne sont pas encore prêts.",
        );
    });

    it("reuses the server message when there are not enough sounds", () => {
        expect(startErrorMessage("NOT_ENOUGH_SOUNDS", "Pas assez de sons.")).toBe(
            "Pas assez de sons. Réduis le nombre de manches ou ajoute des packs.",
        );
    });

    it("explains refused packs", () => {
        expect(startErrorMessage("PACK_UNAVAILABLE", "")).toContain("plus disponible");
        expect(startErrorMessage("PACK_LOCKED", "")).toContain("payant");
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
        expect(isSubmissionRefusal("NOT_HOST")).toBe(false);
    });
});
