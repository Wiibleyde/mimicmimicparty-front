import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AuthPage from "./auth-page";
import AuthProvider from "./auth-provider";

const navigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
    useNavigate: () => navigate,
    Link: ({
        to,
        children,
        replace: _replace,
        ...props
    }: {
        to: string;
        replace?: boolean;
        children?: React.ReactNode;
    }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

const json = (status: number, body?: unknown) =>
    new Response(body ? JSON.stringify(body) : null, {
        status,
        headers: { "Content-Type": "application/json" },
    });

const unauthenticated = () => json(401, { error: { code: "UNAUTHORIZED", message: "" } });

const renderPage = (mode: "login" | "register", guestPseudo?: string) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AuthProvider>
                <AuthPage mode={mode} guestPseudo={guestPseudo} />
            </AuthProvider>
        </QueryClientProvider>,
    );

const fillRegistration = async () => {
    await userEvent.type(screen.getByLabelText("E-mail"), "alice@example.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "correct-horse");
    await userEvent.click(screen.getByRole("checkbox", { name: /J'accepte les conditions/ }));
};

describe("AuthPage", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        navigate.mockReset();
        fetchMock.mockReset();
        fetchMock.mockResolvedValueOnce(unauthenticated());
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => vi.unstubAllGlobals());

    it("links both tabs and the guest exits", () => {
        renderPage("login");

        expect(screen.getByRole("button", { name: "Connexion" })).toHaveAttribute(
            "aria-current",
            "page",
        );
        expect(screen.getByRole("button", { name: "Inscription" })).toHaveAttribute(
            "href",
            "/register",
        );
        expect(screen.getByRole("button", { name: "Jouer sans compte" })).toHaveAttribute(
            "href",
            "/",
        );
        expect(
            screen.getByRole("button", { name: "Continuer avec un pseudo seul" }),
        ).toBeInTheDocument();
    });

    it("shows the guest banner and prefills the pseudo on registration", () => {
        renderPage("register", "Léa");

        expect(screen.getByText(/Session invité · Léa/)).toBeInTheDocument();
        expect(screen.getByLabelText("Pseudo")).toHaveValue("Léa");
    });

    it("shows validation errors without calling the API", async () => {
        renderPage("register");
        await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));

        expect(screen.getByText(/au moins 3 caractères/)).toBeInTheDocument();
        expect(screen.getByText("Saisis ton e-mail")).toBeInTheDocument();
        expect(screen.getByText("Accepte les conditions pour continuer")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("shows the API error on the matching field", async () => {
        renderPage("register", "Alice");
        await fillRegistration();
        fetchMock.mockResolvedValueOnce(
            json(409, { error: { code: "PSEUDO_TAKEN", message: "Ce pseudo est déjà pris" } }),
        );
        await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));

        expect(await screen.findByText("Ce pseudo est déjà pris")).toBeInTheDocument();
    });

    it("shows the welcome screen after a successful registration", async () => {
        renderPage("register", "Alice");
        await fillRegistration();
        fetchMock.mockResolvedValueOnce(
            json(201, {
                id: "1",
                email: "alice@example.com",
                pseudo: "Alice",
                avatarUrl: null,
                role: "PLAYER",
            }),
        );
        await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));

        expect(await screen.findByText("Bienvenue Alice !")).toBeInTheDocument();
        expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
            pseudo: "Alice",
            email: "alice@example.com",
            password: "correct-horse",
        });
    });

    it("flags both fields and shows the banner on invalid credentials", async () => {
        renderPage("login");
        await userEvent.type(screen.getByLabelText("E-mail"), "alice@example.com");
        await userEvent.type(screen.getByLabelText("Mot de passe"), "wrong-password");
        fetchMock.mockResolvedValueOnce(
            json(401, {
                error: { code: "INVALID_CREDENTIALS", message: "E-mail ou mot de passe incorrect" },
            }),
        );
        await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "E-mail ou mot de passe incorrect",
        );
        expect(screen.getByText("Vérifie ton mot de passe")).toBeInTheDocument();
        expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
        expect(navigate).not.toHaveBeenCalled();
    });

    it("goes home after a successful login", async () => {
        renderPage("login");
        await userEvent.type(screen.getByLabelText("E-mail"), "alice@example.com");
        await userEvent.type(screen.getByLabelText("Mot de passe"), "correct-horse");
        fetchMock.mockResolvedValueOnce(
            json(200, {
                id: "1",
                email: "alice@example.com",
                pseudo: "Alice",
                avatarUrl: null,
                role: "PLAYER",
            }),
        );
        await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: "/" }));
    });
});
