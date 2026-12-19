import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
import { watchRoom } from "@/lib/api/audience";
import { getWatchSession, storeWatchSession } from "@/lib/public-vote/watch-session";
import { latestSocket, useFakeWebSocket } from "@/test/fake-web-socket";
import WatchPage from "./watch-page";

vi.mock("@tanstack/react-router", () => ({
    Link: ({ to, children }: { to: string; children?: React.ReactNode }) => (
        <a href={to}>{children}</a>
    ),
}));
vi.mock("@/components/custom/page-layout", () => ({
    default: ({ headerButtons, children }: Record<string, React.ReactNode>) => (
        <main>
            {headerButtons}
            {children}
        </main>
    ),
}));
vi.mock("@/lib/api/audience", () => ({ watchRoom: vi.fn() }));

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <Toaster>
                <WatchPage roomCode="12345" />
            </Toaster>
        </QueryClientProvider>,
    );

describe("WatchPage", () => {
    useFakeWebSocket();
    const getUserMedia = vi.fn();

    beforeEach(() => {
        localStorage.clear();
        vi.stubGlobal("navigator", { ...navigator, mediaDevices: { getUserMedia } });
    });

    it("joins without a nickname nor a microphone, then follows the room", async () => {
        vi.mocked(watchRoom).mockResolvedValue({ sessionToken: "s1", nickname: null });
        renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Regarder" }));
        await act(() => vi.advanceTimersByTimeAsync(20));
        const socket = latestSocket();
        act(() => socket.open());

        expect(watchRoom).toHaveBeenCalledWith("12345", "");
        expect(socket.url).toMatch(/\/ws\/watch$/);
        expect(JSON.parse(socket.sent[0] ?? "")).toEqual({
            type: "rejoin",
            payload: { code: "12345", sessionToken: "s1" },
        });

        act(() => {
            socket.receive({
                type: "settings_updated",
                payload: { mode: "public_vote", packIds: [], voiceChatMode: "between_rounds" },
            });
            socket.receive({ type: "spectators_updated", payload: { count: 2 } });
        });
        expect(screen.getByText("2 spectateurs")).toBeInTheDocument();
        expect(screen.getByRole("heading")).toHaveTextContent("La partie va bientôt commencer");
        expect(getUserMedia).not.toHaveBeenCalled();
    });

    it("comes back to the form when the room is closed", () => {
        storeWatchSession("12345", { sessionToken: "s1", nickname: "Zoé" });
        renderPage();
        const socket = latestSocket();
        act(() => socket.open());
        act(() =>
            socket.receive({ type: "error", payload: { code: "INVALID_SESSION", message: "" } }),
        );

        expect(screen.getByRole("button", { name: "Regarder" })).toBeInTheDocument();
        expect(getWatchSession("12345")).toBeNull();
    });
});
