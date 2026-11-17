import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TakeStatus } from "./use-take-timer";
import { useTakeWaveform } from "./use-take-waveform";

type Params = { status: TakeStatus; progress: number; level: number };

const render = (initial: Params) =>
    renderHook((params: Params) => useTakeWaveform({ ...params, barCount: 4 }), {
        initialProps: initial,
    });

describe("useTakeWaveform", () => {
    it("starts empty", () => {
        const { result } = render({ status: "idle", progress: 0, level: 0 });
        expect(result.current).toEqual([0, 0, 0, 0]);
    });

    it("fills the bar of the current time slot, keeping the peak", () => {
        const { result, rerender } = render({ status: "recording", progress: 0.1, level: 0.4 });
        rerender({ status: "recording", progress: 0.1, level: 0.2 });
        rerender({ status: "recording", progress: 0.3, level: 0.7 });
        expect(result.current).toEqual([0.4, 0.7, 0, 0]);
    });

    it("stops filling once the take is done", () => {
        const { result, rerender } = render({ status: "recording", progress: 0.1, level: 0.4 });
        rerender({ status: "done", progress: 0.6, level: 0.9 });
        expect(result.current).toEqual([0.4, 0, 0, 0]);
    });

    it("never writes past the last bar", () => {
        const { result } = render({ status: "recording", progress: 1, level: 0.5 });
        expect(result.current).toEqual([0, 0, 0, 0.5]);
    });
});
