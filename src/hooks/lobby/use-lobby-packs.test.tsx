import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import { personalPack, sharedPack } from "@/test/personal-pack";
import { useLobbyPacks } from "./use-lobby-packs";

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>
        <FakeAuth>{children}</FakeAuth>
    </QueryClientProvider>
);

const signedInClient = new QueryClient();

const signedInWrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={signedInClient}>
        <FakeAuth account={FAKE_ACCOUNT}>{children}</FakeAuth>
    </QueryClientProvider>
);

describe("useLobbyPacks", () => {
    afterEach(() => vi.restoreAllMocks());

    it("adds the account's own and shared packs to the official ones", async () => {
        vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
            const url = String(input);
            if (url.endsWith("/me/packs")) return Response.json({ packs: [personalPack()] });
            if (url.endsWith("/me/shared-packs")) return Response.json({ packs: [sharedPack()] });
            return Response.json({ packs: [] });
        });
        const { result } = renderHook(() => useLobbyPacks(() => true), {
            wrapper: signedInWrapper,
        });

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.packs.map(({ ownerLabel }) => ownerLabel)).toEqual([
            "Ton pack",
            "Pack de Bob",
        ]);
    });

    it("does not ask for personal packs without an account", async () => {
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => Response.json({ packs: [] }));
        const { result } = renderHook(() => useLobbyPacks(() => true), { wrapper });

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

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
