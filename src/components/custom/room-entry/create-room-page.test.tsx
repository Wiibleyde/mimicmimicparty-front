import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Account } from "@/lib/api/auth";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
import CreateRoomPage from "./create-room-page";

vi.mock("@tanstack/react-router", () => ({
    useNavigate: () => vi.fn(),
    Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
        <a href={to} {...props}>
            {children}
        </a>
    ),
}));

vi.mock("@/hooks/mic/use-headphones-tip", () => ({
    useHeadphonesTip: () => undefined,
}));

const renderPage = (account: Account | null = null) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <FakeAuth account={account}>
                <CreateRoomPage />
            </FakeAuth>
        </QueryClientProvider>,
    );

describe("CreateRoomPage", () => {
    it("renders the creation form with a disabled submit button", () => {
        renderPage();

        expect(screen.getByRole("heading", { name: "Créer une salle" })).toBeInTheDocument();
        expect(screen.getByLabelText("Ton pseudo")).toHaveAttribute("maxlength", "16");
        expect(
            screen.getByText("Visible par les autres joueurs. 16 caractères max."),
        ).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Créer la salle" })).toBeDisabled();
    });

    it("explains that the mic must be tested before creating", () => {
        renderPage();

        expect(
            screen.getByText("Teste ton micro pour pouvoir créer la salle."),
        ).toBeInTheDocument();
    });

    it("fills and locks the pseudo with the account pseudo", () => {
        renderPage(FAKE_ACCOUNT);

        const pseudo = screen.getByLabelText("Ton pseudo");
        expect(pseudo).toHaveValue("Alice");
        expect(pseudo).toHaveAttribute("readonly");
        expect(screen.getByText("Pseudo de ton compte.")).toBeInTheDocument();
    });

    it("lets a guest type a pseudo", () => {
        renderPage();

        expect(screen.getByLabelText("Ton pseudo")).not.toHaveAttribute("readonly");
    });
});
