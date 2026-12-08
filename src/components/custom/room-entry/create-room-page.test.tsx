import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <CreateRoomPage />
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
});
