import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { apiUrl } from "@/lib/api/url";
import {
    deferredLoader,
    fakeAudioBuffer,
    fakeAudioContext,
    round,
} from "@/test/fake-round-playback";
import { useRoundPlayback } from "./use-round-playback";

vi.mock("@/lib/sentry", () => ({
    errorReporter: { warn: vi.fn(), capture: vi.fn() },
}));

describe("useRoundPlayback scheduling", () => {
    it("schedules the sound at the server start time once decoded", async () => {
        const { loader, load, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const serverNow = () => 9_000;
        const { result } = renderHook(() =>
            useRoundPlayback(round, serverNow, { loader, audioContext }),
        );

        expect(result.current).toMatchObject({ roundId: "r1", status: "pending" });
        expect(load).toHaveBeenCalledWith("s1", apiUrl("/sounds/s1/playback.mp3"));

        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.resume).toHaveBeenCalled();
        // delai = (10000 - 9000) / 1000 = 1s, ajouté à currentTime (5) => 6
        expect(audioContext.source.start).toHaveBeenCalledWith(6);
        expect(result.current).toMatchObject({
            roundId: "r1",
            status: "playing",
            duration: 4,
        });
        expect(result.current.peaks).toHaveLength(48);
    });

    it("plays the sound under StrictMode", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result } = renderHook(
            () => useRoundPlayback(round, () => 9_000, { loader, audioContext }),
            { wrapper: StrictMode },
        );

        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.source.start).toHaveBeenCalledTimes(1);
        expect(audioContext.source.start).toHaveBeenCalledWith(6);
        expect(result.current).toMatchObject({ roundId: "r1", status: "playing" });
    });

    it("reschedules when startAt changes while the sound is loading", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { result, rerender } = renderHook(
            ({ startAt }) =>
                useRoundPlayback({ ...round, startAt }, () => 9_000, { loader, audioContext }),
            { initialProps: { startAt: round.startAt } },
        );

        rerender({ startAt: 12_000 });
        await act(async () => resolve(fakeAudioBuffer(4)));

        expect(audioContext.source.start).toHaveBeenCalledTimes(1);
        expect(audioContext.source.start).toHaveBeenCalledWith(8);
        expect(result.current).toMatchObject({ roundId: "r1", status: "playing" });
    });

    it("stops the playing source on unmount", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        const { unmount } = renderHook(() =>
            useRoundPlayback(round, () => 9_000, { loader, audioContext }),
        );

        await act(async () => resolve(fakeAudioBuffer(4)));
        expect(audioContext.source.stop).not.toHaveBeenCalled();

        unmount();

        expect(audioContext.source.stop).toHaveBeenCalledTimes(1);
    });

    it("never schedules in the past", async () => {
        const { loader, resolve } = deferredLoader();
        const audioContext = fakeAudioContext();
        // startAt déjà dépassé de 5s
        const serverNow = () => round.startAt + 5_000;
        renderHook(() => useRoundPlayback(round, serverNow, { loader, audioContext }));

        await act(async () => resolve());

        expect(audioContext.source.start).toHaveBeenCalledWith(audioContext.currentTime);
    });
});
