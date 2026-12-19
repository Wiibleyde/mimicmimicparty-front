import { sharedAudioContext } from "./audio-context";

export class SoundLoadError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "SoundLoadError";
    }
}

// Un son de 15 s décodé en stéréo à 48 kHz pèse environ 5,5 Mo.
const DEFAULT_MAX_SOUNDS = 10;

type SoundLoaderOptions = {
    decode: (data: ArrayBuffer) => Promise<AudioBuffer>;
    fetchFn?: (url: string) => Promise<Response>;
    retries?: number;
    retryDelayMs?: number;
    timeoutMs?: number;
    maxSounds?: number;
};

export type SoundLoader = {
    load: (soundId: string, url: string) => Promise<AudioBuffer>;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createSoundLoader({
    decode,
    retries = 2,
    retryDelayMs = 500,
    timeoutMs = 15_000,
    maxSounds = DEFAULT_MAX_SOUNDS,
    fetchFn = (url) => fetch(url, { signal: AbortSignal.timeout(timeoutMs) }),
}: SoundLoaderOptions): SoundLoader {
    const cache = new Map<string, Promise<AudioBuffer>>();

    async function download(url: string): Promise<ArrayBuffer> {
        for (let attempt = 0; ; attempt++) {
            try {
                const response = await fetchFn(url);
                if (response.ok) return await response.arrayBuffer();
                if (response.status < 500 || attempt >= retries) {
                    throw new SoundLoadError(`Sound download failed with HTTP ${response.status}`);
                }
            } catch (error) {
                if (error instanceof SoundLoadError || attempt >= retries) throw error;
            }
            await wait(retryDelayMs * 2 ** attempt);
        }
    }

    return {
        load(soundId, url) {
            const cached = cache.get(soundId);
            const sound = cached ?? download(url).then(decode);
            cache.delete(soundId);
            cache.set(soundId, sound);
            if (cached) return cached;
            for (const oldestId of cache.keys()) {
                if (cache.size <= maxSounds) break;
                cache.delete(oldestId);
            }
            sound.catch(() => {
                if (cache.get(soundId) === sound) cache.delete(soundId);
            });
            return sound;
        },
    };
}

/** Un chargeur propre à un écran : son cache disparaît avec lui. */
export const createAudioLoader = () =>
    createSoundLoader({ decode: (data) => sharedAudioContext().decodeAudioData(data) });

export const soundLoader = createAudioLoader();
