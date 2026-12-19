import { vi } from "vitest";
import type { AudioPlayer } from "@/hooks/audio/use-audio-player";

export const idlePlayer = (): AudioPlayer => ({
    status: "idle",
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    play: vi.fn(),
    pause: vi.fn(),
    toggle: vi.fn(),
    stop: vi.fn(),
});
