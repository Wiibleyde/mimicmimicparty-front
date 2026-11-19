import { describe, expect, it } from "vitest";
import { failureFromGetUserMediaError, MICROPHONE_ERROR_MESSAGES } from "./microphone-errors";

describe("failureFromGetUserMediaError", () => {
    it("maps NotAllowedError to a denied status", () => {
        expect(failureFromGetUserMediaError(new DOMException("x", "NotAllowedError"))).toEqual({
            status: "denied",
            message: MICROPHONE_ERROR_MESSAGES.notAllowed,
        });
    });

    it("maps NotFoundError to a missing device error", () => {
        expect(failureFromGetUserMediaError(new DOMException("x", "NotFoundError"))).toEqual({
            status: "error",
            message: MICROPHONE_ERROR_MESSAGES.notFound,
        });
    });

    it("falls back to the unknown error for anything else", () => {
        const unknown = { status: "error", message: MICROPHONE_ERROR_MESSAGES.unknown };
        expect(failureFromGetUserMediaError(new DOMException("x", "AbortError"))).toEqual(unknown);
        expect(failureFromGetUserMediaError(new Error("boom"))).toEqual(unknown);
    });
});
