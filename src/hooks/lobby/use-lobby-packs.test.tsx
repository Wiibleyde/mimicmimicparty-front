import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useLobbyPacks } from "./use-lobby-packs";

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe("useLobbyPacks", () => {
    it("sends the new selection and keeps it once sent", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyPacks(send), { wrapper });

        act(() => result.current.toggle("a"));

        expect(send).toHaveBeenCalledWith({ type: "update_settings", payload: { packIds: ["a"] } });
        expect(result.current.selectedIds).toEqual(["a"]);
    });

    it("keeps the previous selection when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyPacks(() => false), { wrapper });

        act(() => result.current.toggle("a"));

        expect(result.current.selectedIds).toEqual([]);
    });

    it("follows the selection broadcast by the server", () => {
        const { result } = renderHook(() => useLobbyPacks(() => true), { wrapper });

        act(() => result.current.applySettings({ packIds: ["b", "c"], mode: "classic" }));

        expect(result.current.selectedIds).toEqual(["b", "c"]);
    });
});
