import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyVoice } from "./use-lobby-voice";

const setup = () => {
    const send = vi.fn().mockReturnValue(true);
    return { send, ...renderHook(() => useLobbyVoice(send)) };
};

const settings = { packIds: [], mode: "classic" as const };

describe("useLobbyVoice", () => {
    it("has no voice chat until the server announces it", () => {
        const { result } = setup();
        expect(result.current).toMatchObject({ configured: false, open: null });

        act(() => result.current.applyState({ open: false }));
        expect(result.current).toMatchObject({ configured: true, open: false });
    });

    it("follows the phases announced by the server", () => {
        const { result } = setup();
        act(() => result.current.applyState({ open: true }));
        expect(result.current.open).toBe(true);
        act(() => result.current.applyState({ open: false }));
        expect(result.current.open).toBe(false);
    });

    it("removes the voice chat when the host turns it off, and keeps the setting reachable", () => {
        const { result } = setup();
        act(() => result.current.applyState({ open: true }));
        act(() => result.current.applySettings({ ...settings, voiceChatMode: "off" }));

        expect(result.current).toMatchObject({ configured: true, open: null, chatMode: "off" });
    });

    it("sends the choice of the host", () => {
        const { result, send } = setup();
        act(() => result.current.selectChatMode("always"));

        expect(send).toHaveBeenCalledWith({
            type: "update_settings",
            payload: { voiceChatMode: "always" },
        });
        expect(result.current.chatMode).toBe("always");
    });
});
