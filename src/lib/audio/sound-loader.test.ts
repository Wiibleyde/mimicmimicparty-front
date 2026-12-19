import { afterEach, describe, expect, it, vi } from "vitest";
import { createSoundLoader, SoundLoadError } from "./sound-loader";

const buffer = { duration: 1 } as AudioBuffer;

function okResponse() {
    return new Response(new ArrayBuffer(8), { status: 200 });
}

function setup(responses: Array<Response | Error>) {
    const fetchFn = vi.fn(async () => {
        const next = responses.shift();
        if (!next) throw new Error("no more responses");
        if (next instanceof Error) throw next;
        return next;
    });
    const decode = vi.fn(async () => buffer);
    const loader = createSoundLoader({ decode, fetchFn, retries: 2, retryDelayMs: 0 });
    return { loader, fetchFn, decode };
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("createSoundLoader", () => {
    it("aborts a download that takes too long and tries again", async () => {
        const signals: AbortSignal[] = [];
        const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
            const signal = init?.signal as AbortSignal;
            signals.push(signal);
            if (signals.length > 1) return Promise.resolve(okResponse());
            return new Promise<Response>((_resolve, reject) => {
                signal.addEventListener("abort", () => reject(signal.reason));
            });
        });
        vi.stubGlobal("fetch", fetchMock);
        const loader = createSoundLoader({
            decode: async () => buffer,
            retryDelayMs: 0,
            timeoutMs: 20,
        });

        await expect(loader.load("s1", "/a.mp3")).resolves.toBe(buffer);
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(signals[0]?.aborted).toBe(true);
    });

    it("downloads and decodes a sound", async () => {
        const { loader, fetchFn, decode } = setup([okResponse()]);

        await expect(loader.load("s1", "/sounds/s1/playback.mp3")).resolves.toBe(buffer);
        expect(fetchFn).toHaveBeenCalledWith("/sounds/s1/playback.mp3");
        expect(decode).toHaveBeenCalledOnce();
    });

    it("serves a sound already loaded from the cache", async () => {
        const { loader, fetchFn } = setup([okResponse()]);

        await loader.load("s1", "/a.mp3");
        await expect(loader.load("s1", "/a.mp3")).resolves.toBe(buffer);
        expect(fetchFn).toHaveBeenCalledOnce();
    });

    it("keeps only the sounds used last", async () => {
        const fetchFn = vi.fn(async (_url: string) => okResponse());
        const loader = createSoundLoader({ decode: async () => buffer, fetchFn, maxSounds: 2 });

        for (const id of ["s1", "s2", "s1", "s3", "s1", "s2"]) await loader.load(id, `/${id}.mp3`);

        expect(fetchFn.mock.calls.map(([url]) => url)).toEqual([
            "/s1.mp3",
            "/s2.mp3",
            "/s3.mp3",
            "/s2.mp3",
        ]);
    });

    it("shares a download in progress", async () => {
        const { loader, fetchFn } = setup([okResponse()]);

        const [first, second] = await Promise.all([
            loader.load("s1", "/a.mp3"),
            loader.load("s1", "/a.mp3"),
        ]);
        expect(first).toBe(second);
        expect(fetchFn).toHaveBeenCalledOnce();
    });

    it("retries after a network error or a server error", async () => {
        const { loader, fetchFn } = setup([
            new TypeError("Failed to fetch"),
            new Response(null, { status: 503 }),
            okResponse(),
        ]);

        await expect(loader.load("s1", "/a.mp3")).resolves.toBe(buffer);
        expect(fetchFn).toHaveBeenCalledTimes(3);
    });

    it("gives up after the last retry", async () => {
        const { loader, fetchFn } = setup([
            new TypeError("Failed to fetch"),
            new TypeError("Failed to fetch"),
            new TypeError("Failed to fetch"),
        ]);

        await expect(loader.load("s1", "/a.mp3")).rejects.toThrow("Failed to fetch");
        expect(fetchFn).toHaveBeenCalledTimes(3);
    });

    it("does not retry a missing sound", async () => {
        const { loader, fetchFn } = setup([new Response(null, { status: 404 })]);

        await expect(loader.load("s1", "/a.mp3")).rejects.toBeInstanceOf(SoundLoadError);
        expect(fetchFn).toHaveBeenCalledOnce();
    });

    it("forgets a failed load so that it can be retried", async () => {
        const { loader, fetchFn } = setup([new Response(null, { status: 404 }), okResponse()]);

        await expect(loader.load("s1", "/a.mp3")).rejects.toThrow();
        await expect(loader.load("s1", "/a.mp3")).resolves.toBe(buffer);
        expect(fetchFn).toHaveBeenCalledTimes(2);
    });

    it("rejects a file that cannot be decoded", async () => {
        const fetchFn = vi.fn(async () => okResponse());
        const decode = vi.fn(async () => {
            throw new DOMException("Unable to decode audio data", "EncodingError");
        });
        const loader = createSoundLoader({ decode, fetchFn, retryDelayMs: 0 });

        await expect(loader.load("s1", "/a.mp3")).rejects.toThrow("Unable to decode");
        expect(fetchFn).toHaveBeenCalledOnce();
    });
});
