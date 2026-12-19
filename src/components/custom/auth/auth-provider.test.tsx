import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import AuthProvider from "./auth-provider";

const alice = { id: "1", email: "a@b.fr", pseudo: "Alice", avatarUrl: null, role: "PLAYER" };

const json = (status: number, body?: unknown) =>
    new Response(body ? JSON.stringify(body) : null, {
        status,
        headers: { "Content-Type": "application/json" },
    });

const Probe = () => {
    const { account, loading, login, logout } = useAuth();
    if (loading) return <p>loading</p>;
    return (
        <>
            <p>{account ? account.pseudo : "guest"}</p>
            <button type="button" onClick={() => login({ email: "a@b.fr", password: "12345678" })}>
                login
            </button>
            <button type="button" onClick={() => logout().catch(() => undefined)}>
                logout
            </button>
        </>
    );
};

const queryClient = new QueryClient();

const renderProbe = () =>
    render(
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Probe />
            </AuthProvider>
        </QueryClientProvider>,
    );

describe("AuthProvider", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        queryClient.clear();
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => vi.unstubAllGlobals());

    it("starts as a guest when the server answers 401 on /auth/me", async () => {
        fetchMock.mockResolvedValueOnce(
            json(401, { error: { code: "UNAUTHORIZED", message: "" } }),
        );
        renderProbe();

        expect(screen.getByText("loading")).toBeInTheDocument();
        expect(await screen.findByText("guest")).toBeInTheDocument();
        expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "include" });
    });

    it("restores the account from the session cookie", async () => {
        fetchMock.mockResolvedValueOnce(json(200, alice));
        renderProbe();

        expect(await screen.findByText("Alice")).toBeInTheDocument();
    });

    it("signs in then signs out", async () => {
        fetchMock.mockResolvedValueOnce(
            json(401, { error: { code: "UNAUTHORIZED", message: "" } }),
        );
        renderProbe();
        await screen.findByText("guest");

        fetchMock.mockResolvedValueOnce(json(200, alice));
        await userEvent.click(screen.getByText("login"));
        expect(await screen.findByText("Alice")).toBeInTheDocument();

        fetchMock.mockResolvedValueOnce(json(204));
        await userEvent.click(screen.getByText("logout"));
        await waitFor(() => expect(screen.getByText("guest")).toBeInTheDocument());
    });

    it("clears account-bound queries on logout", async () => {
        fetchMock.mockResolvedValueOnce(json(200, alice));
        renderProbe();
        await screen.findByText("Alice");
        queryClient.setQueryData(["my-submissions", 1], ["alice-sound"]);

        fetchMock.mockResolvedValueOnce(json(204));
        await userEvent.click(screen.getByText("logout"));

        await screen.findByText("guest");
        expect(queryClient.getQueryData(["my-submissions", 1])).toBeUndefined();
    });

    it("stays signed in when the server refuses the logout", async () => {
        fetchMock.mockResolvedValueOnce(json(200, alice));
        renderProbe();
        await screen.findByText("Alice");

        fetchMock.mockResolvedValueOnce(
            json(403, { error: { code: "FORBIDDEN_ORIGIN", message: "Origine refusée" } }),
        );
        await userEvent.click(screen.getByText("logout"));

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    it("stays a guest when the server is unreachable", async () => {
        fetchMock.mockRejectedValueOnce(new TypeError("network"));
        renderProbe();

        expect(await screen.findByText("guest")).toBeInTheDocument();
    });
});
