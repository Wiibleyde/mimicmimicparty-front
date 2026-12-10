import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PublicPack } from "@/lib/api/packs";
import { useLobbyPacks } from "./use-lobby-packs";

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

const stubPacks = (packs: PublicPack[]) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ packs }) }));

const pack = (id: string, overrides: Partial<PublicPack> = {}): PublicPack => ({
    id,
    name: id,
    accessType: "FREE",
    soundCount: 3,
    ...overrides,
});

afterEach(() => vi.unstubAllGlobals());

describe("useLobbyPacks", () => {
    it("sends the playable packs by default", async () => {
        stubPacks([pack("a"), pack("b", { accessType: "SHOP" })]);
        const { result } = renderHook(() => useLobbyPacks(), { wrapper });

        await waitFor(() => expect(result.current.packIds).toEqual(["a"]));
    });

    it("omits packIds when no pack is playable", async () => {
        stubPacks([pack("b", { accessType: "SHOP" }), pack("c", { soundCount: 0 })]);
        const { result } = renderHook(() => useLobbyPacks(), { wrapper });

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.packIds).toBeUndefined();
    });
});
