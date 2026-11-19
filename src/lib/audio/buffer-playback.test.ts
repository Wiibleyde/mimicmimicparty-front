import { describe, expect, it, vi } from "vitest";
import { fakeAudioBuffer, fakeAudioContext } from "@/test/fake-round-playback";
import { playBufferAtServerTime } from "./buffer-playback";

describe("playBufferAtServerTime", () => {
    it("connects the buffer to the destination and starts it after the server delay", () => {
        const audioContext = fakeAudioContext();
        const buffer = fakeAudioBuffer(4);

        const source = playBufferAtServerTime(audioContext, buffer, 10_000, 9_000);

        expect(audioContext.resume).toHaveBeenCalled();
        expect(source).toBe(audioContext.source);
        expect(source.buffer).toBe(buffer);
        expect(source.connect).toHaveBeenCalledWith(audioContext.destination);
        expect(source.start).toHaveBeenCalledWith(6);
    });

    it("subtracts the output latency, falling back to the base latency", () => {
        const withOutput = { ...fakeAudioContext(), outputLatency: 0.25, baseLatency: 0.01 };
        playBufferAtServerTime(withOutput, fakeAudioBuffer(1), 10_000, 9_000);
        expect(withOutput.source.start).toHaveBeenCalledWith(5.75);

        const baseOnly = { ...fakeAudioContext(), outputLatency: 0, baseLatency: 0.5 };
        playBufferAtServerTime(baseOnly, fakeAudioBuffer(1), 10_000, 9_000);
        expect(baseOnly.source.start).toHaveBeenCalledWith(5.5);
    });

    it("never schedules in the past", () => {
        const audioContext = fakeAudioContext();

        playBufferAtServerTime(audioContext, fakeAudioBuffer(1), 10_000, 15_000);

        expect(audioContext.source.start).toHaveBeenCalledWith(audioContext.currentTime);
    });

    it("ignores a refused resume", () => {
        const audioContext = fakeAudioContext();
        audioContext.resume = vi.fn(() => Promise.reject(new Error("blocked")));

        expect(() =>
            playBufferAtServerTime(audioContext, fakeAudioBuffer(1), 10_000, 9_000),
        ).not.toThrow();
    });
});
