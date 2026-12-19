import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
        const { result } = renderHook(() => useLobbyPacks(() => true, FAKE_ACCOUNT.id, true), {
            wrapper: signedInWrapper,
        });

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.packs.map(({ ownerLabel }) => ownerLabel)).toEqual([
            "Ton pack",
            "Pack de Bob",
        ]);
    });

    it("marks the shop packs the host's account obtained as playable", async () => {
        const shop = {
            id: "s",
            name: "Boutique",
            accessType: "SHOP",
            soundCount: 2,
            coverUrl: null,
        };
        vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
            const url = String(input);
            if (url.endsWith("/me/shop/packs")) return Response.json({ packs: [{ id: "s" }] });
            if (url === "http://localhost:3000/packs")
                return Response.json({ packs: [shop, { ...shop, id: "t" }] });
            return Response.json({ packs: [] });
        });
        const freshWrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={new QueryClient()}>
                <FakeAuth account={FAKE_ACCOUNT}>{children}</FakeAuth>
            </QueryClientProvider>
        );
        const { result } = renderHook(() => useLobbyPacks(() => true, FAKE_ACCOUNT.id, true), {
            wrapper: freshWrapper,
        });

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.packs.map(({ id, owned }) => [id, owned])).toEqual([
            ["s", true],
            ["t", false],
        ]);
    });

    it("hides personal packs, even cached, from a host who entered the room as a guest", async () => {
        signedInClient.setQueryData(["player-packs", "mine"], [personalPack()]);
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => Response.json({ packs: [] }));
        const { result } = renderHook(() => useLobbyPacks(() => true, null, true), {
            wrapper: signedInWrapper,
        });

        await waitFor(() => expect(fetchSpy).toHaveBeenCalled());

        expect(result.current.packs).toEqual([]);
        expect(fetchSpy.mock.calls.some(([input]) => String(input).includes("/me/"))).toBe(false);
    });

    it("reloads every pack list on refresh", async () => {
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => Response.json({ packs: [] }));
        const { result } = renderHook(() => useLobbyPacks(() => true, FAKE_ACCOUNT.id, true), {
            wrapper: signedInWrapper,
        });
        await waitFor(() => expect(result.current.loading).toBe(false));
        await waitFor(() => expect(signedInClient.isFetching()).toBe(0));
        fetchSpy.mockClear();

        act(() => result.current.refresh());

        await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(4));
    });

    it("does not reload the packs during a game, only back in the waiting room", async () => {
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => Response.json({ packs: [] }));
        const { result, rerender } = renderHook(
            ({ inWaitingRoom }) => useLobbyPacks(() => true, FAKE_ACCOUNT.id, inWaitingRoom),
            { wrapper: signedInWrapper, initialProps: { inWaitingRoom: true } },
        );
        await waitFor(() => expect(result.current.loading).toBe(false));
        await waitFor(() => expect(signedInClient.isFetching()).toBe(0));
        fetchSpy.mockClear();

        rerender({ inWaitingRoom: false });
        await act(async () => {
            focusManager.setFocused(false);
            focusManager.setFocused(true);
            await new Promise((resolve) => setTimeout(resolve));
        });
        expect(fetchSpy).not.toHaveBeenCalled();

        rerender({ inWaitingRoom: true });
        await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(4));
        focusManager.setFocused(undefined);
    });

    it("does not ask for personal packs without an account", async () => {
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => Response.json({ packs: [] }));
        const { result } = renderHook(() => useLobbyPacks(() => true, null, true), { wrapper });

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it("sends the new selection and keeps it once sent", () => {
        const send = vi.fn().mockReturnValue(true);
        const { result } = renderHook(() => useLobbyPacks(send, null, true), { wrapper });

        act(() => result.current.toggle("a"));

        expect(send).toHaveBeenCalledWith({ type: "update_settings", payload: { packIds: ["a"] } });
        expect(result.current.selectedIds).toEqual(["a"]);
    });

    it("keeps the previous selection when the connection is closed", () => {
        const { result } = renderHook(() => useLobbyPacks(() => false, null, true), { wrapper });

        act(() => result.current.toggle("a"));

        expect(result.current.selectedIds).toEqual([]);
    });

    it("follows the selection broadcast by the server", () => {
        const { result } = renderHook(() => useLobbyPacks(() => true, null, true), { wrapper });

        act(() =>
            result.current.applySettings({
                packIds: ["b", "c"],
                mode: "classic",
                voiceChatMode: "between_rounds",
            }),
        );

        expect(result.current.selectedIds).toEqual(["b", "c"]);
    });
});
