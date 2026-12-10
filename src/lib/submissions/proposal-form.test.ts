import { describe, expect, it } from "vitest";
import { canSubmitProposal } from "./proposal-form";

const file = new File([new Uint8Array(10)], "chat.mp3");

describe("canSubmitProposal", () => {
    it("exige un fichier et un nom non vide", () => {
        expect(canSubmitProposal({ file, name: "Chat" })).toBe(true);
        expect(canSubmitProposal({ file: null, name: "Chat" })).toBe(false);
        expect(canSubmitProposal({ file, name: "   " })).toBe(false);
    });
});
