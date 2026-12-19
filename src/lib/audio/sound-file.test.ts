import { describe, expect, it } from "vitest";
import { canSubmitSound, nameFromFile, soundFileError } from "./sound-file";

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);

describe("soundFileError", () => {
    it("accepte un MP3 léger", () => {
        expect(soundFileError(file("chat.mp3"))).toBeNull();
    });

    it("refuse un format inconnu", () => {
        expect(soundFileError(file("chat.txt"))).toContain("Formats");
    });

    it("refuse un fichier de plus de 5 Mio", () => {
        expect(soundFileError(file("chat.wav", 5 * 1024 * 1024 + 1))).toContain("5 Mio");
    });
});

describe("nameFromFile", () => {
    it("retire l'extension", () => {
        expect(nameFromFile(file("chèvre en colère.mp3"))).toBe("chèvre en colère");
    });
});

describe("canSubmitSound", () => {
    it("exige un fichier et un nom non vide", () => {
        const chosen = file("chat.mp3");
        expect(canSubmitSound({ file: chosen, name: "Chat" })).toBe(true);
        expect(canSubmitSound({ file: null, name: "Chat" })).toBe(false);
        expect(canSubmitSound({ file: chosen, name: "   " })).toBe(false);
    });
});
