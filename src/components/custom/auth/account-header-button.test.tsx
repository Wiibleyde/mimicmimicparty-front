import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { AuthError } from "@/lib/api/auth";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import AccountHeaderButton from "./account-header-button";

vi.mock("@tanstack/react-router", () => ({
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

describe("AccountHeaderButton", () => {
    it("offers to sign in to a guest", () => {
        render(
            <Toaster>
                <FakeAuth>
                    <AccountHeaderButton />
                </FakeAuth>
            </Toaster>,
        );

        expect(screen.getByRole("button", { name: "Se connecter" })).toHaveAttribute(
            "href",
            "/login",
        );
    });

    it("keeps the account links in a menu that opens on demand", async () => {
        render(
            <Toaster>
                <FakeAuth account={FAKE_ACCOUNT}>
                    <AccountHeaderButton />
                </FakeAuth>
            </Toaster>,
        );

        expect(screen.getByLabelText("Alice")).toHaveTextContent("A");
        expect(screen.queryByRole("menuitem", { name: "Mes amis" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Menu du compte de Alice" }));

        const links = (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
        expect(links).toEqual([
            "Mon profil",
            "Mes amis",
            "Mes packs",
            "Proposer un son",
            "Boutique",
            "Se déconnecter",
        ]);
        expect(screen.getByRole("menuitem", { name: "Mes amis" })).toHaveAttribute(
            "href",
            "/friends",
        );
    });

    it("tells the player when the logout fails", async () => {
        const logout = vi
            .fn()
            .mockRejectedValue(new AuthError("NETWORK_ERROR", "Serveur injoignable"));
        render(
            <Toaster>
                <FakeAuth account={FAKE_ACCOUNT} logout={logout}>
                    <AccountHeaderButton />
                </FakeAuth>
            </Toaster>,
        );

        await userEvent.click(screen.getByRole("button", { name: "Menu du compte de Alice" }));
        await userEvent.click(await screen.findByRole("menuitem", { name: "Se déconnecter" }));

        expect(await screen.findByText("Déconnexion impossible")).toBeInTheDocument();
        expect(screen.getByText("Serveur injoignable")).toBeInTheDocument();
    });

    it.each([
        ["PLAYER", false],
        ["MODERATOR", true],
        ["ADMIN", true],
    ] as const)("shows the administration link for %s: %s", async (role, visible) => {
        render(
            <Toaster>
                <FakeAuth account={{ ...FAKE_ACCOUNT, role }}>
                    <AccountHeaderButton />
                </FakeAuth>
            </Toaster>,
        );

        await userEvent.click(screen.getByRole("button", { name: "Menu du compte de Alice" }));
        await screen.findAllByRole("menuitem");

        expect(screen.queryByRole("menuitem", { name: "Administration" }) !== null).toBe(visible);
    });
});
