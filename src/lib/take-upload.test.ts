import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackTakeUpload, waitForTakeUpload } from "./take-upload";

const ROUND = "round-1";

describe("waitForTakeUpload", () => {
    let now: number;
    const serverNow = () => now;

    beforeEach(() => {
        vi.useFakeTimers();
        now = 10_000;
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    const settledAfter = async (promise: Promise<void>) => {
        let done = false;
        promise.then(() => {
            done = true;
        });
        let elapsed = 0;
        while (!done && elapsed < 5000) {
            await vi.advanceTimersByTimeAsync(100);
            elapsed += 100;
        }
        return elapsed;
    };

    it("does not wait without an upload for this round", async () => {
        const otherRound = trackTakeUpload("round-0", new Promise(() => {}));

        expect(await settledAfter(waitForTakeUpload(null, ROUND, 20_000, serverNow))).toBe(100);
        expect(await settledAfter(waitForTakeUpload(otherRound, ROUND, 20_000, serverNow))).toBe(
            100,
        );
    });

    it("waits for the upload to finish", async () => {
        let finish: () => void = () => {};
        const upload = trackTakeUpload(ROUND, new Promise<void>((resolve) => (finish = resolve)));
        setTimeout(() => finish(), 400);

        expect(await settledAfter(waitForTakeUpload(upload, ROUND, 20_000, serverNow))).toBe(400);
    });

    it("stops waiting 1.5 s after the upload started", async () => {
        const upload = trackTakeUpload(ROUND, new Promise(() => {}));

        expect(await settledAfter(waitForTakeUpload(upload, ROUND, 20_000, serverNow))).toBe(1500);
    });

    it("stops waiting 1 s after the deadline in server time", async () => {
        const upload = trackTakeUpload(ROUND, new Promise(() => {}));

        expect(await settledAfter(waitForTakeUpload(upload, ROUND, now + 200, serverNow))).toBe(
            1200,
        );
    });

    it("does not wait once the deadline cap is past", async () => {
        const upload = trackTakeUpload(ROUND, new Promise(() => {}));

        expect(await settledAfter(waitForTakeUpload(upload, ROUND, now - 1500, serverNow))).toBe(
            100,
        );
    });

    it("falls back to the upload cap without a deadline", async () => {
        const upload = trackTakeUpload(ROUND, new Promise(() => {}));

        expect(await settledAfter(waitForTakeUpload(upload, ROUND, null, serverNow))).toBe(1500);
    });
});
