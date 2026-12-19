import { describe, expect, it } from "vitest";
import { avatarFileError } from "./avatar-file";

const file = (type: string, size = 10) => new File([new Uint8Array(size)], "a", { type });

describe("avatarFileError", () => {
    it("accepts PNG, JPEG and WebP under 2 Mio", () => {
        for (const type of ["image/png", "image/jpeg", "image/webp"]) {
            expect(avatarFileError(file(type))).toBeNull();
        }
    });

    it("refuses other formats", () => {
        expect(avatarFileError(file("image/gif"))).toBe("Formats acceptés : PNG, JPEG, WebP");
    });

    it("refuses a file over 2 Mio", () => {
        expect(avatarFileError(file("image/png", 2 * 1024 * 1024 + 1))).toBe(
            "L'image dépasse 2 Mio",
        );
    });
});
