import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayer } from "./use-audio-player";

class FakeAudio {
    static instances: FakeAudio[] = [];
    preload = "";
    currentTime = 0;
    duration = 0;
    src: string;
    playResult: Promise<void> = Promise.resolve();
    private listeners: Record<string, (() => void)[]> = {};

    constructor(src: string) {
        this.src = src;
        FakeAudio.instances.push(this);
    }
    addEventListener(type: string, listener: () => void) {
        if (!this.listeners[type]) this.listeners[type] = [];
        this.listeners[type].push(listener);
    }
    removeEventListener(type: string, listener: () => void) {
        this.listeners[type] = (this.listeners[type] ?? []).filter((l) => l !== listener);
    }
    dispatch(type: string) {
        for (const listener of this.listeners[type] ?? []) listener();
    }
    play() {
        return this.playResult;
    }
    pause() {}
    load() {}
    removeAttribute() {}
}

beforeEach(() => {
    FakeAudio.instances = [];
    vi.stubGlobal("Audio", FakeAudio);
});

describe("useAudioPlayer autoplay rejection", () => {
    it("does not flip to error when the browser blocks autoplay", async () => {
        const { result } = renderHook(() => useAudioPlayer("take.mp3"));
        const audio = FakeAudio.instances[0];
        audio.playResult = Promise.reject(new DOMException("blocked", "NotAllowedError"));

        await act(async () => {
            result.current.play();
        });

        expect(result.current.status).not.toBe("error");
    });

    it("still flips to error on a genuine media error event", () => {
        const { result } = renderHook(() => useAudioPlayer("take.mp3"));
        const audio = FakeAudio.instances[0];

        act(() => {
            audio.dispatch("error");
        });

        expect(result.current.status).toBe("error");
    });
});
