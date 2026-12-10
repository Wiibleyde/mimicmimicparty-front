import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "@/lib/api/auth";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import AdminLoginPage from "./admin-login-page";

const navigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
    useNavigate: () => navigate,
    Navigate: ({ to }: { to: string }) => <p>redirection vers {to}</p>,
}));

beforeEach(() => navigate.mockClear());

const renderPage = (role: Account["role"]) => {
    const logout = vi.fn(async () => {});
    const login = vi.fn(async () => ({ ...FAKE_ACCOUNT, role }));
    render(
        <FakeAuth login={login} logout={logout}>
            <AdminLoginPage />
        </FakeAuth>,
    );
    return { login, logout };
};

const submit = async () => {
    await userEvent.type(screen.getByLabelText("E-mail"), "gab@mimic.app");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "secret-pass");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
};

describe("AdminLoginPage", () => {
    it("ouvre la console après la connexion d'un modérateur", async () => {
        renderPage("MODERATOR");
        await submit();
        await waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: "/admin" }));
    });

    it("déconnecte et refuse un compte joueur", async () => {
        const { logout } = renderPage("PLAYER");
        await submit();
        expect(await screen.findByRole("alert")).toHaveTextContent("n'a pas accès");
        expect(logout).toHaveBeenCalled();
        expect(navigate).not.toHaveBeenCalled();
    });

    it("refuse un modérateur qui choisit le rôle administrateur", async () => {
        const { logout } = renderPage("MODERATOR");
        await userEvent.click(screen.getByRole("button", { name: "Administrateur" }));
        await submit();
        expect(await screen.findByRole("alert")).toBeTruthy();
        expect(logout).toHaveBeenCalled();
        expect(navigate).not.toHaveBeenCalled();
    });

    it("garde le message d'accès refusé si la déconnexion échoue", async () => {
        const logout = vi.fn().mockRejectedValue(new Error("réseau"));
        const login = vi.fn(async () => ({ ...FAKE_ACCOUNT, role: "PLAYER" as const }));
        render(
            <FakeAuth login={login} logout={logout}>
                <AdminLoginPage />
            </FakeAuth>,
        );
        await submit();
        expect(await screen.findByRole("alert")).toHaveTextContent("n'a pas accès");
    });

    it("redirige un modérateur déjà connecté", () => {
        render(
            <FakeAuth account={{ ...FAKE_ACCOUNT, role: "MODERATOR" }}>
                <AdminLoginPage />
            </FakeAuth>,
        );
        expect(screen.getByText("redirection vers /admin")).toBeTruthy();
    });
});
