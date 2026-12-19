import { describe, expect, it } from "vitest";
import { META } from "@/components/custom/home/how-to-play-content";

describe("how to play content", () => {
    it("does not claim the voice stays in the browser", () => {
        expect(META.join(" ")).not.toMatch(/navigateur/);
    });
});
