import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ClientMessage } from "@/lib/ws/protocol";
import { useLobbyMode } from "./use-lobby-mode";

describe("useLobbyMode", () => {
    it("starts in the classic mode and sends the host's choice", () => {
        const send = vi.fn((_message: ClientMessage) => true);
        const { result } = renderHook(() => useLobbyMode(send));
        expect(result.current.mode).toBe("classic");

        act(() => result.current.select("mystery"));

        expect(send).toHaveBeenCalledWith({
            type: "update_settings",
            payload: { mode: "mystery" },
        });
        expect(result.current.mode).toBe("mystery");
    });

    it("sends nothing for the current mode and keeps it when the socket is closed", () => {
        const send = vi.fn((_message: ClientMessage) => false);
        const { result } = renderHook(() => useLobbyMode(send));

        act(() => result.current.select("classic"));
        expect(send).not.toHaveBeenCalled();

        act(() => result.current.select("mystery"));
        expect(result.current.mode).toBe("classic");
    });

    it("follows the mode broadcast by the server", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));

        act(() => result.current.applySettings({ packIds: [], mode: "telephone" }));

        expect(result.current.mode).toBe("telephone");
    });

    it("goes back to the room's mode when the server refuses the choice", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));
        act(() => result.current.applySettings({ packIds: [], mode: "mystery" }));
        act(() => result.current.select("telephone"));

        let handled = false;
        act(() => {
            handled = result.current.handleRefusal("MODE_UNAVAILABLE");
        });

        expect(handled).toBe(true);
        expect(result.current.mode).toBe("mystery");
    });

    it("leaves other refusals to the rest of the lobby", () => {
        const { result } = renderHook(() => useLobbyMode(() => true));
        act(() => result.current.select("mystery"));

        expect(result.current.handleRefusal("PLAYERS_NOT_READY")).toBe(false);
        expect(result.current.mode).toBe("mystery");
    });
});
