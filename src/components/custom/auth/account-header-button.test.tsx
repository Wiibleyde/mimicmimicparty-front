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

    it("shows the initial of the account pseudo in the avatar", () => {
        render(
            <Toaster>
                <FakeAuth account={FAKE_ACCOUNT}>
                    <AccountHeaderButton />
                </FakeAuth>
            </Toaster>,
        );

        expect(screen.getByLabelText("Alice")).toHaveTextContent("A");
        expect(screen.getByRole("button", { name: "Déconnexion" })).toBeInTheDocument();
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

        await userEvent.click(screen.getByRole("button", { name: "Déconnexion" }));

        expect(await screen.findByText("Déconnexion impossible")).toBeInTheDocument();
        expect(screen.getByText("Serveur injoignable")).toBeInTheDocument();
    });
});
