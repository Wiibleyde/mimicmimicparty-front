import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import AdminShell from "./admin-shell";

vi.mock("@tanstack/react-router", () => ({
    Outlet: () => <p>contenu admin</p>,
    Navigate: ({ to }: { to: string }) => <p>redirection vers {to}</p>,
    Link: ({ to, children }: { to: string; children?: React.ReactNode }) => (
        <a href={to}>{children}</a>
    ),
}));

const renderShell = (role?: "PLAYER" | "MODERATOR" | "ADMIN") =>
    render(
        <Toaster>
            <FakeAuth account={role ? { ...FAKE_ACCOUNT, role } : null}>
                <AdminShell />
            </FakeAuth>
        </Toaster>,
    );

describe("AdminShell", () => {
    it("redirige vers la connexion admin sans compte", () => {
        renderShell();
        expect(screen.getByText("redirection vers /admin/login")).toBeTruthy();
    });

    it("refuse l'accès à un joueur", () => {
        renderShell("PLAYER");
        expect(screen.getByRole("heading", { name: "Accès refusé" })).toBeTruthy();
        expect(screen.queryByText("contenu admin")).toBeNull();
        expect(screen.getByRole("button", { name: "Changer de compte" })).toBeTruthy();
    });

    it.each(["MODERATOR", "ADMIN"] as const)("affiche la console à un compte %s", (role) => {
        renderShell(role);
        expect(screen.getByText("contenu admin")).toBeTruthy();
        expect(screen.getByRole("navigation", { name: "Navigation admin" })).toBeTruthy();
    });
});
