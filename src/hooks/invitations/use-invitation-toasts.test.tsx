import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import InvitationListener from "@/components/custom/invitations/invitation-listener";
import { Toaster } from "@/components/ui/toast";
import { RoomError } from "@/lib/api/rooms";
import { FAKE_ACCOUNT, FakeAuth } from "@/test/fake-auth";

const enterLobby = vi.fn();
const joinInvitedRoom = vi.fn();
let onSocketMessage: (message: unknown) => void = () => {};

vi.mock("@/hooks/realtime/use-account-socket", () => ({
    useAccountSocket: (handler: (message: unknown) => void) => {
        onSocketMessage = handler;
    },
}));
vi.mock("@/hooks/room-entry/use-enter-lobby", () => ({ useEnterLobby: () => enterLobby }));
vi.mock("@/lib/invitations/join-invited-room", () => ({
    joinInvitedRoom: (...args: unknown[]) => joinInvitedRoom(...args),
}));

const invitation = (expiresAt = Date.now() + 60_000) => ({
    type: "invitation_received",
    payload: {
        invitationId: "inv-1",
        roomCode: "123456",
        from: { userId: "u2", pseudo: "Léa", avatarUrl: null },
        expiresAt,
    },
});

const renderListener = (account = FAKE_ACCOUNT) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <FakeAuth account={account}>
                    <InvitationListener />
                </FakeAuth>
            </Toaster>
        </QueryClientProvider>,
    );

describe("invitation toasts", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("shows who invited the player", async () => {
        renderListener();
        act(() => onSocketMessage(invitation()));

        expect(await screen.findByText("Léa t'invite à jouer")).toBeInTheDocument();
        expect(screen.getByText("Salle 123456")).toBeInTheDocument();
    });

    it("joins the room with the account profile when accepting", async () => {
        const admission = { code: "123456" };
        joinInvitedRoom.mockResolvedValue({ admission, color: "red" });
        renderListener();
        act(() => onSocketMessage(invitation()));

        await userEvent.click(await screen.findByRole("button", { name: "Rejoindre" }));

        await vi.waitFor(() =>
            expect(enterLobby).toHaveBeenCalledWith(admission, {
                pseudo: FAKE_ACCOUNT.pseudo,
                color: "red",
            }),
        );
        expect(joinInvitedRoom).toHaveBeenCalledWith("123456", FAKE_ACCOUNT.pseudo);
    });

    it("reports a join failure in a toast", async () => {
        joinInvitedRoom.mockRejectedValue(new RoomError("ROOM_FULL", "La salle est pleine."));
        renderListener();
        act(() => onSocketMessage(invitation()));

        await userEvent.click(await screen.findByRole("button", { name: "Rejoindre" }));

        expect(await screen.findByText("La salle est pleine.")).toBeInTheDocument();
        expect(enterLobby).not.toHaveBeenCalled();
    });

    it("removes the toast when the invitation expires", async () => {
        renderListener();
        act(() => onSocketMessage(invitation()));
        await screen.findByText("Léa t'invite à jouer");

        act(() =>
            onSocketMessage({ type: "invitation_expired", payload: { invitationId: "inv-1" } }),
        );

        await vi.waitFor(() =>
            expect(screen.queryByText("Léa t'invite à jouer")).not.toBeInTheDocument(),
        );
    });
});
