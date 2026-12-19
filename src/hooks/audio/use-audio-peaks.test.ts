import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createSoundLoader } from "@/lib/audio/sound-loader";
import { useAudioPeaks } from "./use-audio-peaks";

const buffer = { getChannelData: () => Float32Array.of(0.25, 0.5) } as unknown as AudioBuffer;

const decode = vi.fn(async () => buffer);

vi.stubGlobal(
    "AudioContext",
    class {
        decodeAudioData = decode;
        close() {}
    },
);

afterEach(() => vi.restoreAllMocks());

it("reads the sound already loaded for the round instead of downloading it again", async () => {
    const fetchFn = vi.fn(async () => new Response(new ArrayBuffer(8)));
    const globalFetch = vi.spyOn(globalThis, "fetch").mockImplementation(fetchFn);
    const loader = createSoundLoader({ decode, fetchFn });
    await loader.load("s1", "/s1.mp3");

    const { result } = renderHook(() => useAudioPeaks("/s1.mp3", 2, { soundId: "s1", loader }));

    await waitFor(() => expect(result.current).toEqual([0.5, 1]));
    expect(fetchFn).toHaveBeenCalledOnce();
    expect(globalFetch).not.toHaveBeenCalled();
});

it("stays flat when the server refuses the file", async () => {
    const fetchFn = vi.fn(async () => new Response("not found", { status: 404 }));
    vi.spyOn(globalThis, "fetch").mockImplementation(fetchFn);
    decode.mockClear();
    const loader = createSoundLoader({ decode, fetchFn });

    const { result } = renderHook(() => useAudioPeaks("/gone.mp3", 2, { loader }));
    await waitFor(() => expect(fetchFn).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));

    expect(decode).not.toHaveBeenCalled();
    expect(result.current).toEqual([0, 0]);
});
