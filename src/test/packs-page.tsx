import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import PacksPage from "@/components/custom/packs/packs-page";
import { Toaster } from "@/components/ui/toast";
import type { PersonalPack } from "@/lib/api/personal-packs";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import { personalPack, sharedPack } from "@/test/personal-pack";

export const API = "http://localhost:3000";

type FakeServer = {
    pack: PersonalPack;
    overrides: Record<string, () => Response | Promise<Response>>;
};

export const server: FakeServer = { pack: personalPack(), overrides: {} };

export function resetServer() {
    server.pack = personalPack();
    server.overrides = {};
}

export const sound = (id: string, name: string) => ({
    id,
    name,
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

const respond = (request: string) => {
    if (server.overrides[request]) return server.overrides[request]();
    switch (request) {
        case "GET /me/packs":
            return Response.json({ packs: [server.pack] });
        case "GET /me/shared-packs":
            return Response.json({ packs: [sharedPack()] });
        case "GET /me/sounds":
            return Response.json({ sounds: [sound("rire", "Mon rire")] });
        case "GET /sounds?page=1&pageSize=100":
            return Response.json({ items: [sound("chat", "Chat")], total: 1 });
        default:
            return Response.json(server.pack);
    }
};

export const mockApi = () =>
    vi
        .spyOn(globalThis, "fetch")
        .mockImplementation(async (input, init) =>
            respond(`${init?.method ?? "GET"} ${String(input).replace(API, "")}`),
        );

type FetchSpy = ReturnType<typeof mockApi>;

export const requestBody = (spy: FetchSpy, method: string, path: string) =>
    spy.mock.calls.find(
        ([input, init]) => init?.method === method && String(input) === `${API}${path}`,
    )?.[1]?.body;

export const renderPage = (account: typeof FAKE_ACCOUNT | null = FAKE_ACCOUNT) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <PacksPage />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );

export const click = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }));
