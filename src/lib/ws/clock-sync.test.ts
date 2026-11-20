import { describe, expect, it } from "vitest";
import { createClockSync, measureClockSample } from "./clock-sync";

describe("measureClockSample", () => {
    it("computes the offset at mid-flight", () => {
        expect(measureClockSample(40, 5_030, 1_040)).toEqual({ rttMs: 40, offsetMs: 4_010 });
    });

    it("gives a negative offset when the client is ahead of the server", () => {
        expect(measureClockSample(20, 500, 1_020)?.offsetMs).toBe(-510);
    });

    it("rejects a sample without a usable server time", () => {
        expect(measureClockSample(20, Number.NaN, 1_020)).toBeNull();
        expect(measureClockSample(20, undefined as unknown as number, 1_020)).toBeNull();
    });

    it("rejects a negative round-trip time", () => {
        expect(measureClockSample(-5, 500, 1_020)).toBeNull();
    });
});

describe("createClockSync", () => {
    it("has no offset before any sample", () => {
        expect(createClockSync(3).offsetMs()).toBeNull();
    });

    it("keeps the offset of the sample with the smallest round-trip time", () => {
        const clockSync = createClockSync(3);
        clockSync.add({ rttMs: 80, offsetMs: 100 });
        clockSync.add({ rttMs: 20, offsetMs: 50 });
        clockSync.add({ rttMs: 60, offsetMs: 70 });

        expect(clockSync.offsetMs()).toBe(50);
    });

    it("forgets samples older than the window", () => {
        const clockSync = createClockSync(2);
        clockSync.add({ rttMs: 10, offsetMs: 1 });
        clockSync.add({ rttMs: 50, offsetMs: 2 });
        clockSync.add({ rttMs: 40, offsetMs: 3 });

        expect(clockSync.offsetMs()).toBe(3);
    });

    it("is full once the window holds enough samples", () => {
        const clockSync = createClockSync(2);
        clockSync.add({ rttMs: 10, offsetMs: 1 });
        expect(clockSync.isFull()).toBe(false);

        clockSync.add({ rttMs: 10, offsetMs: 1 });
        expect(clockSync.isFull()).toBe(true);
    });
});
