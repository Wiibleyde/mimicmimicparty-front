import { describe, expect, it } from "vitest";
import { parseShareCode } from "./share-code";

describe("parseShareCode", () => {
    it("ignores case and surrounding spaces", () => {
        expect(parseShareCode(" k7m2qx9p ")).toBe("K7M2QX9P");
    });

    it("rejects a wrong length or an ambiguous character", () => {
        expect(parseShareCode("K7M2QX9")).toBeNull();
        expect(parseShareCode("K7M2QX90")).toBeNull();
    });
});
