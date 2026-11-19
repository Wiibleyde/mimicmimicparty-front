import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TakeStatus } from "./use-take-timer";
import { useTakeWaveform } from "./use-take-waveform";

type Params = { status: TakeStatus; levels: number[] };

const render = (initial: Params) =>
    renderHook((params: Params) => useTakeWaveform({ ...params, barCount: 4 }), {
        initialProps: initial,
    });

describe("useTakeWaveform", () => {
    it("starts empty", () => {
        const { result } = render({ status: "idle", levels: [0, 0, 0, 0] });
        expect(result.current).toEqual([0, 0, 0, 0]);
    });

    it("reflects the live mic levels while recording, like the mic test", () => {
        const { result, rerender } = render({
            status: "recording",
            levels: [0.2, 0.4, 0, 0],
        });
        expect(result.current).toEqual([0.2, 0.4, 0, 0]);

        rerender({ status: "recording", levels: [0.1, 0.9, 0.3, 0] });
        expect(result.current).toEqual([0.1, 0.9, 0.3, 0]);
    });

    it("freezes the last shape once the take is done", () => {
        const { result, rerender } = render({
            status: "recording",
            levels: [0.4, 0.2, 0, 0],
        });
        rerender({ status: "done", levels: [0.9, 0.9, 0.9, 0.9] });
        expect(result.current).toEqual([0.4, 0.2, 0, 0]);
    });

    it("clears the shape when the take is reset to idle", () => {
        const { result, rerender } = render({
            status: "recording",
            levels: [0.4, 0, 0, 0],
        });
        rerender({ status: "idle", levels: [0, 0, 0, 0] });
        expect(result.current).toEqual([0, 0, 0, 0]);
    });
});
