import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { ACCOUNT_QUERY_KEY } from "@/hooks/auth/account-query-key";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import ProfilePage from "./profile-page";

vi.mock("@tanstack/react-router", () => ({
    useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
        select({ location: { pathname: "/profile" } }),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const API = "http://localhost:3000";

const CachedAuth = ({ children }: { children: React.ReactNode }) => {
    const { data } = useQuery({
        queryKey: ACCOUNT_QUERY_KEY,
        queryFn: () => FAKE_ACCOUNT,
        staleTime: Infinity,
    });
    return <FakeAuth account={data ?? null}>{children}</FakeAuth>;
};

const renderPage = (account: typeof FAKE_ACCOUNT | null = FAKE_ACCOUNT) => {
    const client = new QueryClient();
    client.setQueryData(ACCOUNT_QUERY_KEY, account);
    render(
        <QueryClientProvider client={client}>
            <Toaster>
                <CachedAuth>
                    <ProfilePage />
                </CachedAuth>
            </Toaster>
        </QueryClientProvider>,
    );
    return client;
};

const mockFetch = (response: () => Response) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => response());

describe("ProfilePage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("asks a visitor to sign in without calling the API", () => {
        const spy = mockFetch(() => Response.json({}));
        renderPage(null);
        expect(screen.getByText(/Connecte-toi pour modifier/)).toBeInTheDocument();
        expect(spy).not.toHaveBeenCalled();
    });

    it("renames the account and updates the cached account", async () => {
        const spy = mockFetch(() => Response.json({ ...FAKE_ACCOUNT, pseudo: "Alicia" }));
        const client = renderPage();
        await userEvent.clear(screen.getByLabelText("Pseudo"));
        await userEvent.type(screen.getByLabelText("Pseudo"), "Alicia");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));

        expect(await screen.findByText("Pseudo enregistré.")).toBeInTheDocument();
        expect(spy).toHaveBeenCalledWith(
            `${API}/me`,
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ pseudo: "Alicia" }),
            }),
        );
        expect(client.getQueryData(ACCOUNT_QUERY_KEY)).toMatchObject({ pseudo: "Alicia" });
    });

    it("announces a taken pseudo and an invalid one", async () => {
        const spy = mockFetch(() =>
            Response.json(
                { error: { code: "PSEUDO_TAKEN", message: "Ce pseudo est déjà pris" } },
                { status: 409 },
            ),
        );
        renderPage();
        await userEvent.clear(screen.getByLabelText("Pseudo"));
        await userEvent.type(screen.getByLabelText("Pseudo"), "Bob");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Ce pseudo est déjà pris");

        spy.mockClear();
        await userEvent.clear(screen.getByLabelText("Pseudo"));
        await userEvent.type(screen.getByLabelText("Pseudo"), "A!");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        expect(screen.getByRole("alert")).toHaveTextContent(/au moins 3 caractères/);
        expect(spy).not.toHaveBeenCalled();
    });

    it("refuses a wrong format before sending, then uploads a valid photo", async () => {
        vi.stubGlobal(
            "URL",
            Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => {} }),
        );
        const spy = mockFetch(() =>
            Response.json({ ...FAKE_ACCOUNT, avatarUrl: "/avatars/a.webp" }),
        );
        const client = renderPage();
        const input = screen.getByLabelText("Fichier de la photo de profil");

        await userEvent.upload(input, new File(["x"], "a.gif", { type: "image/gif" }), {
            applyAccept: false,
        });
        expect(screen.getByRole("alert")).toHaveTextContent("Formats acceptés : PNG, JPEG, WebP");
        expect(screen.queryByRole("button", { name: "Envoyer" })).not.toBeInTheDocument();

        await userEvent.upload(input, new File(["x"], "a.png", { type: "image/png" }));
        expect(screen.getByAltText("Aperçu de ton nouvel avatar")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Envoyer" }));

        await waitFor(() =>
            expect(client.getQueryData(ACCOUNT_QUERY_KEY)).toMatchObject({
                avatarUrl: "/avatars/a.webp",
            }),
        );
        expect(spy).toHaveBeenCalledWith(
            `${API}/me/avatar`,
            expect.objectContaining({ method: "POST" }),
        );
        vi.unstubAllGlobals();
    });

    it("removes the photo", async () => {
        const spy = mockFetch(() => Response.json(FAKE_ACCOUNT));
        renderPage({ ...FAKE_ACCOUNT, avatarUrl: "/avatars/a.webp" });
        await userEvent.click(screen.getByRole("button", { name: "Supprimer la photo" }));
        await waitFor(() =>
            expect(spy).toHaveBeenCalledWith(
                `${API}/me/avatar`,
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
    });
});
