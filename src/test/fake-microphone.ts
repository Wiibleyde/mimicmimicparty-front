import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { useMicrophone } from "@/hooks/mic/use-microphone";

export const RAW_SETTINGS: MediaTrackSettings = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    sampleRate: 48000,
};

export const createFakeStream = (settings: MediaTrackSettings = RAW_SETTINGS) => {
    const track = {
        stop: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        clone: () => createFakeStream(settings).track,
        getSettings: () => settings,
        readyState: "live",
        enabled: true,
    };
    const stream = {
        getTracks: () => [track],
        getAudioTracks: () => [track],
        getVideoTracks: () => [track],
    } as unknown as MediaStream;
    return { stream, track };
};

export const deferred = <T>() => {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
};

const releaseMicrophone = () => {
    const { result } = renderHook(() => useMicrophone());
    act(() => result.current.release());
};

/**
 * `useMicrophone` partage son état au niveau du module : on le remet à zéro avant et après chaque
 * test, et on installe un `getUserMedia` factice sur un contexte sécurisé.
 */
export function installMicrophoneEnvironment() {
    const getUserMedia = vi.fn();

    beforeEach(() => {
        releaseMicrophone();
        getUserMedia.mockReset();
        vi.stubGlobal("isSecureContext", true);
        vi.stubGlobal("AudioContext", class {});
        Object.defineProperty(navigator, "mediaDevices", {
            value: { getUserMedia },
            configurable: true,
        });
    });

    afterEach(() => {
        releaseMicrophone();
        vi.unstubAllGlobals();
        Object.defineProperty(navigator, "mediaDevices", { value: undefined, configurable: true });
    });

    return { getUserMedia };
}
