// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { storeAdminKey, storedAdminKey } from "./admin-key-storage";

describe("admin key storage", () => {
    afterEach(() => {
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("returns an empty key when nothing is stored", () => {
        expect(storedAdminKey()).toBe("");
    });

    it("stores the key in sessionStorage only", () => {
        storeAdminKey("secret");

        expect(storedAdminKey()).toBe("secret");
        expect(sessionStorage.getItem("lab-admin-key")).toBe("secret");
        expect(localStorage.getItem("lab-admin-key")).toBeNull();
    });

    it("forgets the key when storing an empty one", () => {
        storeAdminKey("secret");
        storeAdminKey("");

        expect(storedAdminKey()).toBe("");
        expect(sessionStorage.getItem("lab-admin-key")).toBeNull();
    });

    it("tolerates an unavailable storage", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("denied");
        });
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("denied");
        });

        expect(() => storeAdminKey("secret")).not.toThrow();
        expect(storedAdminKey()).toBe("");
    });
});
