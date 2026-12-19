import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyMode } from "./use-lobby-mode";

describe("useLobbyMode", () => {
    it("sends only the mode and keeps it once sent", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyMode(send));

        act(() => result.current.select("telephone"));

        expect(send).toHaveBeenCalledWith({
            type: "update_settings",
            payload: { mode: "telephone" },
        });
        expect(result.current.mode).toBe("telephone");
    });

    it("reports the new mode once sent, so the host gets its default rounds", () => {
        const onSelect = vi.fn();
        const { result, rerender } = renderHook(({ send }) => useLobbyMode(send, onSelect), {
            initialProps: { send: vi.fn().mockReturnValue(false) },
        });

        act(() => result.current.select("telephone"));
        expect(onSelect).not.toHaveBeenCalled();

        rerender({ send: vi.fn().mockReturnValue(true) });
        act(() => result.current.select("telephone"));
        expect(onSelect).toHaveBeenCalledWith("telephone");
    });

    it("does not resend the mode already selected", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyMode(send));

        act(() => result.current.select("classic"));

        expect(send).not.toHaveBeenCalled();
    });

    it("keeps the previous mode when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyMode(() => false));

        act(() => result.current.select("telephone"));

        expect(result.current.mode).toBe("classic");
    });

    it("follows the mode broadcast by the server", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));

        act(() =>
            result.current.applySettings({
                packIds: [],
                mode: "telephone",
                voiceChatMode: "between_rounds",
            }),
        );

        expect(result.current.mode).toBe("telephone");
    });

    it("goes back to the room's mode when the server refuses the choice", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));
        act(() =>
            result.current.applySettings({
                packIds: [],
                mode: "telephone",
                voiceChatMode: "between_rounds",
            }),
        );
        act(() => result.current.select("mystery"));

        let handled = false;
        act(() => {
            handled = result.current.handleRefusal("MODE_UNAVAILABLE");
        });

        expect(handled).toBe(true);
        expect(result.current.mode).toBe("telephone");
    });

    it("leaves other refusals to the rest of the lobby", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));
        act(() => result.current.select("telephone"));

        expect(result.current.handleRefusal("PLAYERS_NOT_READY")).toBe(false);
        expect(result.current.mode).toBe("telephone");
    });
});
