import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import type { FriendList } from "@/lib/api/friends";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import FriendsPage from "./friends-page";

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/friends" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const person = (userId: string, pseudo: string) => ({ userId, pseudo, avatarUrl: null });

const LIST: FriendList = {
    friends: [
        { ...person("1", "Tom"), online: true },
        { ...person("2", "Sam"), online: false },
    ],
    incoming: [person("3", "Jade")],
    outgoing: [person("4", "Nico")],
    blocked: [person("5", "Bob")],
};

type Call = { method: string; url: string; body: unknown };

const mockFriendsApi = (calls: Call[], failRequest?: Response) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const method = init?.method ?? "GET";
        const url = String(input);
        calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : null });
        if (method === "GET") return Response.json(LIST);
        if (failRequest && url.endsWith("/friends/requests")) return failRequest;
        return new Response(null, { status: 204 });
    });

const renderPage = (account = FAKE_ACCOUNT as typeof FAKE_ACCOUNT | null) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <FriendsPage />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );

afterEach(() => vi.restoreAllMocks());

describe("FriendsPage", () => {
    it("asks a guest to sign in without calling the API", () => {
        const calls: Call[] = [];
        mockFriendsApi(calls);
        renderPage(null);

        for (const link of screen.getAllByRole("button", { name: "Se connecter" })) {
            expect(link).toHaveAttribute("href", "/login");
        }
        expect(calls).toHaveLength(0);
    });

    it("lists online friends first and every friend in the all tab", async () => {
        mockFriendsApi([]);
        renderPage();

        expect(await screen.findByText("Tom")).toBeInTheDocument();
        expect(screen.queryByText("Sam")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Tous · 2" }));
        expect(screen.getByText("Sam")).toBeInTheDocument();
    });

    it("accepts a received request from the requests tab", async () => {
        const calls: Call[] = [];
        mockFriendsApi(calls);
        renderPage();

        await userEvent.click(await screen.findByRole("button", { name: "Demandes · 2" }));
        await userEvent.click(screen.getByRole("button", { name: "Accepter Jade" }));

        expect(calls).toContainEqual(
            expect.objectContaining({
                method: "POST",
                url: expect.stringContaining("/friends/requests/3/accept"),
            }),
        );
    });

    it("removes and blocks a friend from the row actions", async () => {
        const calls: Call[] = [];
        mockFriendsApi(calls);
        renderPage();

        await userEvent.click(await screen.findByRole("button", { name: "Actions pour Tom" }));
        await userEvent.click(screen.getByRole("button", { name: "Bloquer Tom" }));
        expect(calls.some((call) => call.url.includes("/blocks/"))).toBe(false);
        await userEvent.click(screen.getByRole("button", { name: "Confirmer le blocage de Tom" }));

        expect(calls).toContainEqual(
            expect.objectContaining({ method: "POST", url: expect.stringContaining("/blocks/1") }),
        );
    });

    it("sends a request by pseudo and confirms it", async () => {
        const calls: Call[] = [];
        mockFriendsApi(calls);
        renderPage();

        await userEvent.type(await screen.findByLabelText("Pseudo du joueur à ajouter"), "Zoe");
        await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));

        expect(
            await screen.findByText(
                "Demande envoyée à Zoe, ou ami ajouté si elle t'avait déjà écrit.",
            ),
        ).toBeInTheDocument();
        expect(calls).toContainEqual(
            expect.objectContaining({ method: "POST", body: { pseudo: "Zoe" } }),
        );
    });

    it("shows the server message when the pseudo is unknown", async () => {
        mockFriendsApi(
            [],
            Response.json(
                { error: { code: "USER_NOT_FOUND", message: "Aucun joueur ne correspond" } },
                { status: 404 },
            ),
        );
        renderPage();

        await userEvent.type(await screen.findByLabelText("Pseudo du joueur à ajouter"), "Nobody");
        await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Aucun joueur ne correspond");
    });
});
