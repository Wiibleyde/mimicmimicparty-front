import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TakeStatus } from "./use-take-timer";
import { useTakeWaveform } from "./use-take-waveform";

const START = 1_000_000;

type Params = { status: TakeStatus; levels: number[] };

const render = (initial: Params) =>
    renderHook(
        (params: Params) =>
            useTakeWaveform({
                ...params,
                startedAt: START,
                maxSeconds: 4,
                barCount: 4,
            }),
        { initialProps: initial },
    );

describe("useTakeWaveform", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(START);
    });
    afterEach(() => vi.useRealTimers());

    it("starts empty", () => {
        const { result } = render({ status: "idle", levels: [0] });
        expect(result.current).toEqual([0, 0, 0, 0]);
    });

    it("fills the bar of the current time slot, keeping the peak", () => {
        const { result, rerender } = render({ status: "recording", levels: [0.2, 0.4] });
        rerender({ status: "recording", levels: [0.1] });
        vi.setSystemTime(START + 1500);
        rerender({ status: "recording", levels: [0.7] });
        expect(result.current).toEqual([0.4, 0.7, 0, 0]);
    });

    it("stops filling once the take is done", () => {
        const { result, rerender } = render({ status: "recording", levels: [0.4] });
        vi.setSystemTime(START + 2500);
        rerender({ status: "done", levels: [0.9] });
        expect(result.current).toEqual([0.4, 0, 0, 0]);
    });

    it("never writes past the last bar", () => {
        vi.setSystemTime(START + 10_000);
        const { result } = render({ status: "recording", levels: [0.5] });
        expect(result.current).toEqual([0, 0, 0, 0.5]);
    });

    it("clears the shape when the take is reset to idle", () => {
        const { result, rerender } = render({ status: "recording", levels: [0.4] });
        rerender({ status: "idle", levels: [0] });
        expect(result.current).toEqual([0, 0, 0, 0]);
    });
});
