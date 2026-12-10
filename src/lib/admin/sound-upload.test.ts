import { describe, expect, it } from "vitest";
import { nameFromFile, soundFileError } from "./sound-upload";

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
