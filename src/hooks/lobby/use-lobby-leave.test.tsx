import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { getLobbySession, storeLobbySession } from "@/lib/lobby/session";
import { useLobby } from "./use-lobby";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: () => ({ account: null, loading: false }) }));
vi.mock("./use-lobby-round", () => ({ useLobbyRound: () => ({}) }));
vi.mock("@/components/ui/toast", () => ({ useToastManager: () => ({ add: vi.fn() }) }));
vi.mock("@/lib/audio/unlock-audio", () => ({ unlockAudio: vi.fn() }));

afterEach(() => sessionStorage.clear());

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

const SESSION = {
    pseudo: "Alice",
    color: "chart-1",
    token: "t",
    sessionToken: "s",
    playerId: "p1",
    hostId: "p1",
} as const;

it("tells the server and forgets the session when the player leaves", () => {
    storeLobbySession("12345", SESSION);
    const send = vi.fn().mockReturnValue(true);
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    act(() => result.current.setConnection((current) => ({ ...current, send })));

    act(() => result.current.leaveRoom());

    expect(send).toHaveBeenCalledWith({ type: "leave" });
    expect(getLobbySession("12345")).toBeNull();
});

it("keeps the session when the connection is closed, to resume the seat", () => {
    storeLobbySession("12345", SESSION);
    const { result } = renderHook(() => useLobby("12345"), { wrapper });

    act(() => result.current.leaveRoom());

    expect(getLobbySession("12345")).not.toBeNull();
});
