import { describe, expect, it } from "vitest";
import { parseServerMessage } from "./protocol";

describe("parseServerMessage", () => {
    it("parses a known server message", () => {
        const raw = JSON.stringify({ type: "pong", payload: { ts: 42, serverTs: 50 } });
        expect(parseServerMessage(raw)).toEqual({
            type: "pong",
            payload: { ts: 42, serverTs: 50 },
        });
    });

    it("rejects an unknown message type", () => {
        expect(parseServerMessage(JSON.stringify({ type: "unknown", payload: {} }))).toBeNull();
    });

    it("rejects invalid JSON", () => {
        expect(parseServerMessage("{not json")).toBeNull();
    });

    it("rejects non-string input", () => {
        expect(parseServerMessage(new ArrayBuffer(8))).toBeNull();
    });

    it("rejects JSON that is not an object", () => {
        expect(parseServerMessage("42")).toBeNull();
        expect(parseServerMessage("null")).toBeNull();
    });
});
