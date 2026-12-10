import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "@/lib/api/auth";
import { fetchRoomPreview, RoomError, type RoomPreview } from "@/lib/api/rooms";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";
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

vi.mock("@/lib/api/rooms", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    fetchRoomPreview: vi.fn(),
}));

const PREVIEW: RoomPreview = {
    code: "12345",
    capacity: 8,
    hostNickname: "Host",
    players: [
        { nickname: "Host", color: "chart-1" },
        { nickname: "Bob", color: "chart-3" },
    ],
};

const renderPage = (code?: string, account: Account | null = null) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <FakeAuth account={account}>
                <JoinRoomPage code={code} />
            </FakeAuth>
        </QueryClientProvider>,
    );

const continueButton = () => screen.getByRole("button", { name: "Continuer" });

describe("JoinRoomPage", () => {
    beforeEach(() => {
        vi.mocked(fetchRoomPreview).mockReset().mockResolvedValue(PREVIEW);
    });

    it("starts with the room code step when the link carries no complete code", () => {
        renderPage("123");

        expect(screen.getByRole("heading", { name: "Rejoindre une salle" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Code de la salle" })).toBeInTheDocument();
        expect(screen.queryByLabelText("Ton pseudo")).not.toBeInTheDocument();
        expect(continueButton()).toBeDisabled();
    });

    it("checks the typed code before asking for the profile", async () => {
        renderPage();

        await userEvent.type(screen.getByRole("textbox", { name: "Code de la salle" }), "12345");
        await userEvent.click(continueButton());

        expect(fetchRoomPreview).toHaveBeenCalledWith("12345");
        expect(await screen.findByText("Salle 12345 de Host · 2/8 joueurs")).toBeInTheDocument();
        expect(screen.getByLabelText("Ton pseudo")).toBeInTheDocument();
    });

    it("keeps the code step with an error for an unknown room", async () => {
        vi.mocked(fetchRoomPreview).mockRejectedValue(new RoomError("ROOM_NOT_FOUND", "nope"));
        renderPage();

        await userEvent.type(screen.getByRole("textbox", { name: "Code de la salle" }), "12345");
        await userEvent.click(continueButton());

        expect(await screen.findByText("Code introuvable")).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Code de la salle" })).toBeInTheDocument();
    });

    it("opens an invitation on the profile step with taken colors disabled", async () => {
        renderPage("12345");

        expect(screen.getByText("Invitation")).toBeInTheDocument();
        expect(await screen.findByLabelText("Ton pseudo")).toBeInTheDocument();
        expect(screen.getByRole("radio", { name: "Rose (déjà prise)" })).toBeDisabled();
        expect(screen.getByRole("radio", { name: "Bleu (déjà prise)" })).toBeDisabled();
        expect(screen.getByRole("radio", { name: "Jaune" })).toBeChecked();
        expect(screen.queryByRole("button", { name: "← Retour" })).toHaveAttribute("href", "/");
    });

    it("fills and locks the pseudo with the account pseudo on an invitation", async () => {
        renderPage("12345", FAKE_ACCOUNT);

        const pseudo = await screen.findByLabelText("Ton pseudo");
        expect(pseudo).toHaveValue("Alice");
        expect(pseudo).toHaveAttribute("readonly");
        expect(continueButton()).toBeEnabled();
    });

    it("explains with a banner when the locked account pseudo is already in the room", async () => {
        vi.mocked(fetchRoomPreview).mockResolvedValue({
            ...PREVIEW,
            players: [...PREVIEW.players, { nickname: "alice", color: "chart-5" }],
        });
        renderPage("12345", FAKE_ACCOUNT);

        await screen.findByLabelText("Ton pseudo");
        await userEvent.click(continueButton());

        expect(screen.getByText("Pseudo déjà utilisé")).toBeInTheDocument();
        expect(
            screen.queryByText("Ce pseudo est déjà pris dans la salle."),
        ).not.toBeInTheDocument();
    });

    it("refuses a nickname already used in the room", async () => {
        renderPage("12345");

        await userEvent.type(await screen.findByLabelText("Ton pseudo"), "bob");
        await userEvent.click(continueButton());

        expect(screen.getByText("Ce pseudo est déjà pris dans la salle.")).toBeInTheDocument();
        expect(screen.queryByText("Teste ton micro")).not.toBeInTheDocument();
    });

    it("ends with the mic test and lets the player go back to the profile", async () => {
        renderPage("12345");

        await userEvent.type(await screen.findByLabelText("Ton pseudo"), "Alice");
        await userEvent.click(continueButton());

        expect(screen.getByRole("heading", { name: "Teste ton micro" })).toBeInTheDocument();
        expect(
            screen.getByText("Teste ton micro pour pouvoir rejoindre la salle."),
        ).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Rejoindre la partie" })).toBeDisabled();

        await userEvent.click(screen.getByRole("button", { name: "← Précédent" }));
        expect(screen.getByLabelText("Ton pseudo")).toHaveValue("Alice");
    });
});
