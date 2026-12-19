// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearWatchSession, getWatchSession, storeWatchSession } from "./watch-session";

describe("watch session", () => {
    beforeEach(() => localStorage.clear());

    it("keeps one session per room", () => {
        storeWatchSession("12345", { sessionToken: "t", nickname: "Zoé" });
        expect(getWatchSession("12345")).toEqual({ sessionToken: "t", nickname: "Zoé" });
        expect(getWatchSession("54321")).toBeNull();
        clearWatchSession("12345");
        expect(getWatchSession("12345")).toBeNull();
    });

    it("ignores an unreadable session", () => {
        for (const stored of ["{", "null", '{"nickname":"Zoé"}']) {
            localStorage.setItem("watch-session:12345", stored);
            expect(getWatchSession("12345")).toBeNull();
        }
    });
});
