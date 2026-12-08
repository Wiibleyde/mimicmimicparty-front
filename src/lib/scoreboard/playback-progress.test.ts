import { describe, expect, it } from "vitest";
import { hasPlaybackStarted, playedBarCount } from "./playback-progress";

describe("hasPlaybackStarted", () => {
    it("is true while playing or paused only", () => {
        expect(hasPlaybackStarted({ status: "playing", currentTime: 0, duration: 4 })).toBe(true);
        expect(hasPlaybackStarted({ status: "paused", currentTime: 1, duration: 4 })).toBe(true);
        expect(hasPlaybackStarted({ status: "idle", currentTime: 0, duration: 4 })).toBe(false);
        expect(hasPlaybackStarted({ status: "error", currentTime: 0, duration: 0 })).toBe(false);
    });
});

describe("playedBarCount", () => {
    it("counts every bar as played before playback starts", () => {
        expect(playedBarCount({ status: "idle", currentTime: 0, duration: 4 }, 20)).toBe(20);
    });

    it("scales the played bars with the playback position", () => {
        expect(playedBarCount({ status: "playing", currentTime: 1, duration: 4 }, 20)).toBe(5);
    });

    it("falls back to every bar when the duration is unknown", () => {
        expect(playedBarCount({ status: "playing", currentTime: 0, duration: 0 }, 20)).toBe(20);
    });
});
