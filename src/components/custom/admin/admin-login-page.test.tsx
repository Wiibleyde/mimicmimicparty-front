import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "@/hooks/auth/auth-context";
import type { Account } from "@/lib/api/auth";
import { FAKE_ACCOUNT } from "@/test/fake-auth";
import AdminLoginPage from "./admin-login-page";

const navigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
    useNavigate: () => navigate,
    Navigate: ({ to }: { to: string }) => <p>redirection vers {to}</p>,
}));

const renderPage = (role: Account["role"]) => {
    const logout = vi.fn(async () => {});
    const login = vi.fn(async () => ({ ...FAKE_ACCOUNT, role }));
    render(
        <AuthContext.Provider
            value={{ account: null, loading: false, login, register: vi.fn(), logout }}
        >
            <AdminLoginPage />
        </AuthContext.Provider>,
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
        expect(await screen.findByRole("alert")).toHaveProperty(
            "textContent",
            expect.stringContaining("n'a pas accès"),
        );
        expect(logout).toHaveBeenCalled();
    });

    it("refuse un modérateur qui choisit le rôle administrateur", async () => {
        const { logout } = renderPage("MODERATOR");
        await userEvent.click(screen.getByRole("button", { name: "Administrateur" }));
        await submit();
        expect(await screen.findByRole("alert")).toBeTruthy();
        expect(logout).toHaveBeenCalled();
    });
});
