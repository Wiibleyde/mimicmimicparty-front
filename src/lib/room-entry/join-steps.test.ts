import { describe, expect, it } from "vitest";
import type { RoomPreview } from "@/lib/api/rooms";
import { isNicknameTaken, previousJoinStep, takenColorsOf } from "./join-steps";

const preview: RoomPreview = {
    code: "12345",
    capacity: 8,
    hostNickname: "Alice",
    players: [
        { nickname: "Alice", color: "chart-1" },
        { nickname: "Bob", color: "chart-4" },
    ],
};

describe("join steps", () => {
    it("lists the colors already used in the room", () => {
        expect(takenColorsOf(preview)).toEqual(["chart-1", "chart-4"]);
        expect(takenColorsOf(null)).toEqual([]);
    });

    it("detects a taken nickname without caring about case", () => {
        expect(isNicknameTaken(preview, "BOB")).toBe(true);
        expect(isNicknameTaken(preview, "Carol")).toBe(false);
        expect(isNicknameTaken(null, "Bob")).toBe(false);
    });

    it("never goes back to the code step of an invitation", () => {
        expect(previousJoinStep("mic", true)).toBe("profile");
        expect(previousJoinStep("profile", false)).toBe("code");
        expect(previousJoinStep("profile", true)).toBeNull();
        expect(previousJoinStep("code", false)).toBeNull();
    });
});
