import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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
            <FakeAuth>
                <AccountHeaderButton />
            </FakeAuth>,
        );

        expect(screen.getByRole("button", { name: "Se connecter" })).toHaveAttribute(
            "href",
            "/login",
        );
    });

    it("shows the initial of the account pseudo in the avatar", () => {
        render(
            <FakeAuth account={FAKE_ACCOUNT}>
                <AccountHeaderButton />
            </FakeAuth>,
        );

        expect(screen.getByLabelText("Alice")).toHaveTextContent("A");
        expect(screen.getByRole("button", { name: "Déconnexion" })).toBeInTheDocument();
    });
});
