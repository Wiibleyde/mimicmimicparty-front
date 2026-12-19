import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "@/lib/take/take-status";
import { useTakeWaveform } from "./use-take-waveform";

const START = 1_000_000;

const render = (initialStatus: TakeStatus) =>
    renderHook(
        (status: TakeStatus) =>
            useTakeWaveform({ status, startedAt: START, maxSeconds: 4, barCount: 4 }),
        { initialProps: initialStatus },
    );

describe("useTakeWaveform", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(START);
    });
    afterEach(() => vi.useRealTimers());

    it("starts empty", () => {
        const { result } = render("idle");
        expect(result.current.bars).toEqual([0, 0, 0, 0]);
    });

    it("fills the bar of the current time slot, keeping the peak", () => {
        const { result } = render("recording");
        act(() => result.current.addLevels([0.2, 0.4]));
        act(() => result.current.addLevels([0.1]));
        vi.setSystemTime(START + 1500);
        act(() => result.current.addLevels([0.7]));
        expect(result.current.bars).toEqual([0.4, 0.7, 0, 0]);
    });

    it("stops filling once the take is done", () => {
        const { result, rerender } = render("recording");
        act(() => result.current.addLevels([0.4]));
        vi.setSystemTime(START + 2500);
        rerender("done");
        act(() => result.current.addLevels([0.9]));
        expect(result.current.bars).toEqual([0.4, 0, 0, 0]);
    });

    it("never writes past the last bar", () => {
        vi.setSystemTime(START + 10_000);
        const { result } = render("recording");
        act(() => result.current.addLevels([0.5]));
        expect(result.current.bars).toEqual([0, 0, 0, 0.5]);
    });

    it("clears the shape when the take is reset to idle", () => {
        const { result, rerender } = render("recording");
        act(() => result.current.addLevels([0.4]));
        rerender("idle");
        expect(result.current.bars).toEqual([0, 0, 0, 0]);
    });
});
