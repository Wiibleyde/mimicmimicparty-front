import { describe, expect, it } from "vitest";
import { isInvitationCode, parseJoinSearchCode } from "./join-search";

describe("parseJoinSearchCode", () => {
    it("keeps a string of one to five digits", () => {
        expect(parseJoinSearchCode("1")).toBe("1");
        expect(parseJoinSearchCode("12345")).toBe("12345");
        expect(parseJoinSearchCode("00123")).toBe("00123");
    });

    it("converts a safe integer to its string form", () => {
        expect(parseJoinSearchCode(12345)).toBe("12345");
        expect(parseJoinSearchCode(7)).toBe("7");
    });

    it("rejects codes that are too long, empty or not numeric", () => {
        expect(parseJoinSearchCode("123456")).toBeUndefined();
        expect(parseJoinSearchCode("")).toBeUndefined();
        expect(parseJoinSearchCode("12a45")).toBeUndefined();
        expect(parseJoinSearchCode("-1")).toBeUndefined();
        expect(parseJoinSearchCode(123456)).toBeUndefined();
        expect(parseJoinSearchCode(-1)).toBeUndefined();
    });

    it("rejects values that are neither strings nor safe integers", () => {
        expect(parseJoinSearchCode(undefined)).toBeUndefined();
        expect(parseJoinSearchCode(null)).toBeUndefined();
        expect(parseJoinSearchCode(1.5)).toBeUndefined();
        expect(parseJoinSearchCode(["12345"])).toBeUndefined();
    });
});

describe("isInvitationCode", () => {
    it("is true only for a complete room code", () => {
        expect(isInvitationCode("12345")).toBe(true);
        expect(isInvitationCode("1234")).toBe(false);
        expect(isInvitationCode(undefined)).toBe(false);
    });
});
