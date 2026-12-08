import { beforeEach, describe, expect, it, vi } from "vitest";
import { rawAudioConstraints, reportIgnoredConstraints } from "./microphone-constraints";

const { warn } = vi.hoisted(() => ({ warn: vi.fn() }));

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn } }));

const streamWithSettings = (...settings: MediaTrackSettings[]) =>
    ({
        getAudioTracks: () => settings.map((track) => ({ getSettings: () => track })),
    }) as unknown as MediaStream;

describe("rawAudioConstraints", () => {
    it("disables the browser processing and asks for a mono track", () => {
        expect(rawAudioConstraints(48000)).toEqual({
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 1,
            sampleRate: 48000,
        });
    });
});

describe("reportIgnoredConstraints", () => {
    beforeEach(() => warn.mockReset());

    it("stays silent when the settings match the raw constraints", () => {
        reportIgnoredConstraints(
            streamWithSettings({ echoCancellation: false, sampleRate: 48000 }),
            48000,
        );

        expect(warn).not.toHaveBeenCalled();
    });

    it("lists every processing the browser kept active", () => {
        reportIgnoredConstraints(
            streamWithSettings({ noiseSuppression: true, autoGainControl: true }),
            undefined,
        );

        expect(warn).toHaveBeenCalledWith("Microphone browser processing still active", {
            processing: "noiseSuppression,autoGainControl",
        });
    });

    it("does not compare sample rates without an AudioContext rate", () => {
        reportIgnoredConstraints(streamWithSettings({ sampleRate: 44100 }), undefined);

        expect(warn).not.toHaveBeenCalled();
    });
});
