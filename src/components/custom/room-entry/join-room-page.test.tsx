import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import JoinRoomPage from "./join-room-page";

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

const renderPage = (code?: string) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <JoinRoomPage code={code} />
        </QueryClientProvider>,
    );

describe("JoinRoomPage", () => {
    it("asks for the room code when the link carries no complete code", () => {
        renderPage("123");

        expect(screen.getByRole("heading", { name: "Rejoindre une salle" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Code de la salle" })).toBeInTheDocument();
        expect(screen.getByLabelText("Ton pseudo")).toBeInTheDocument();
        expect(screen.getByText("Ta couleur")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Rejoindre" })).toBeDisabled();
    });

    it("shows the invitation view with the room code of a complete link", () => {
        renderPage("12345");

        expect(screen.getByText("Invitation")).toBeInTheDocument();
        expect(screen.getByText("Salle 12345 · Mode Classique")).toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "Code de la salle" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Rejoindre la partie" })).toBeDisabled();
    });

    it("explains that the mic must be tested before joining", () => {
        renderPage("12345");

        expect(
            screen.getByText("Teste ton micro pour pouvoir rejoindre la salle."),
        ).toBeInTheDocument();
    });

    it("always offers a way back to the home page", () => {
        renderPage();

        expect(screen.getByRole("button", { name: "← Retour" })).toHaveAttribute("href", "/");
    });
});
