import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { useLobby } from "./use-lobby";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: () => ({ account: null, loading: false }) }));
vi.mock("./use-lobby-round", () => ({ useLobbyRound: () => ({}) }));
vi.mock("@/components/ui/toast", () => ({ useToastManager: () => ({ add: vi.fn() }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

it("lets the player answer again when the connection was lost before the server replied", () => {
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    act(() => result.current.setConnection((current) => ({ ...current, send: () => true })));
    act(() => result.current.guess.guess("r1", 2));
    expect(result.current.guess.pendingChoice("r1")).toBe(2);

    act(() =>
        result.current.handleServerMessage({ type: "welcome", payload: { clientId: "bob" } }),
    );

    expect(result.current.guess.pendingChoice("r1")).toBeNull();
});
