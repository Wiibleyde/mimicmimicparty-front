import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyWheel } from "./use-lobby-wheel";

describe("useLobbyWheel", () => {
    it("starts disabled", () => {
        const { result } = renderHook(() => useLobbyWheel(() => true));
        expect(result.current.enabled).toBe(false);
    });

    it("sends only the wheel setting and keeps it once sent", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyWheel(send));

        act(() => result.current.toggle(true));

        expect(send).toHaveBeenCalledWith({ type: "update_settings", payload: { wheel: true } });
        expect(result.current.enabled).toBe(true);
    });

    it("keeps the previous state when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyWheel(() => false));

        act(() => result.current.toggle(true));

        expect(result.current.enabled).toBe(false);
    });

    it("follows the setting broadcast by the server", () => {
        const { result } = renderHook(() => useLobbyWheel(() => true));

        act(() => result.current.applySettings({ wheel: true }));
        expect(result.current.enabled).toBe(true);

        act(() => result.current.applySettings({ wheel: false }));
        expect(result.current.enabled).toBe(false);
    });

    it("treats an old server without wheel as enabled", () => {
        const { result } = renderHook(() => useLobbyWheel(() => true));

        act(() => result.current.applySettings({ packIds: [], mode: "classic" }));

        expect(result.current.enabled).toBe(true);
    });
});
