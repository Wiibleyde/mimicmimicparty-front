import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { type AudioPlayer, useAudioPlayer } from "./use-audio-player";
import { useAudioSequence } from "./use-audio-sequence";

vi.mock("./use-audio-player", () => ({ useAudioPlayer: vi.fn() }));

const ORIGINAL = "/sounds/s1/playback.mp3";
const TAKE_A = "/takes/a.mp3";
const TAKE_B = "/takes/b.mp3";

let players: Map<string | null, AudioPlayer>;

function playerFor(src: string | null): AudioPlayer {
    const existing = players.get(src);
    if (existing) return existing;
    const player: AudioPlayer = {
        status: "idle",
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        play: vi.fn(),
        pause: vi.fn(),
        toggle: vi.fn(),
        stop: vi.fn(),
    };
    players.set(src, player);
    return player;
}

describe("useAudioSequence", () => {
    beforeEach(() => {
        players = new Map();
        vi.mocked(useAudioPlayer).mockImplementation((src) => ({ ...playerFor(src) }));
    });

    it("moves on to the next sound when one fails to load", () => {
        const { rerender } = renderHook(() => useAudioSequence([ORIGINAL, TAKE_A]));
        expect(playerFor(ORIGINAL).play).toHaveBeenCalledTimes(1);

        Object.assign(playerFor(ORIGINAL), { status: "error" });
        rerender();

        expect(playerFor(TAKE_A).play).toHaveBeenCalledTimes(1);
    });

    it("interrupts the queue to replay the take asked for", () => {
        const { result, rerender } = renderHook(() => useAudioSequence([ORIGINAL, TAKE_A]));
        Object.assign(playerFor(ORIGINAL), { status: "playing", isPlaying: true });
        rerender();
        expect(result.current.playingUrl).toBe(ORIGINAL);

        act(() => result.current.playOnly(TAKE_B));

        expect(playerFor(TAKE_B).play).toHaveBeenCalledTimes(1);
        expect(playerFor(TAKE_A).play).not.toHaveBeenCalled();
    });
});
