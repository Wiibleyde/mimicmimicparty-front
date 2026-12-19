import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import type { PhaseChange, ServerMessage, SoundFeatures } from "@/lib/ws/protocol";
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

const phaseMessage = (phase: PhaseChange["phase"]): ServerMessage => ({
    type: "phase_changed",
    payload: { phase, round: null, deadline: null },
});

const WELCOME: ServerMessage = { type: "welcome", payload: { clientId: "bob" } };

it.each(["results", "funny_vote", "finished"] as const)(
    "forgets the finished game when the room went back to the lobby during a cut in %s",
    (phase) => {
        const { result } = renderHook(() => useLobby("12345"), { wrapper });
        act(() => result.current.ready.toggleReady());
        act(() => result.current.handleServerMessage(phaseMessage(phase)));
        act(() =>
            result.current.handleServerMessage({
                type: "leaderboard",
                payload: { entries: [{ playerId: "bob", rank: 1, total: 80, bestRound: 80 }] },
            }),
        );

        act(() => result.current.handleServerMessage(WELCOME));
        act(() => result.current.handleServerMessage(phaseMessage("lobby")));

        expect(result.current.game.standings.entries).toEqual([]);
        expect(result.current.ready.ready).toBe(false);
    },
);

it("keeps the take in progress on reconnection", () => {
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    act(() => result.current.handleServerMessage(phaseMessage("imitating")));

    act(() => result.current.handleServerMessage(WELCOME));

    expect(result.current.game.game?.phase).toBe("imitating");
});

it("keeps the ready state when a first connection or a reconnection lands in the lobby", () => {
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    act(() => result.current.ready.toggleReady());

    for (const message of [WELCOME, phaseMessage("lobby"), WELCOME, phaseMessage("lobby")]) {
        act(() => result.current.handleServerMessage(message));
    }

    expect(result.current.ready.ready).toBe(true);
});

it("starts the funniest vote without the favorite of the last round", () => {
    const send = vi.fn(() => true);
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    act(() => result.current.setConnection((current) => ({ ...current, send })));
    act(() => result.current.favorite.pick("r1", "bob"));

    act(() =>
        result.current.handleServerMessage({
            type: "phase_changed",
            payload: { phase: "funny_vote", round: null, deadline: null },
        }),
    );
    expect(result.current.favorite.choice).toBeNull();

    act(() => result.current.favorite.pick("r1", "bob"));
    expect(send).toHaveBeenCalledTimes(2);
});

it("sends the imitation again when the round is still open after a cut", async () => {
    const { result } = renderHook(() => useLobby("12345"), { wrapper });
    const imitating = {
        type: "phase_changed",
        payload: {
            phase: "imitating",
            round: { id: "r1", chain: null, mystery: null },
            deadline: null,
        },
    } as ServerMessage;
    act(() => result.current.handleServerMessage(imitating));
    const features: SoundFeatures = {
        version: 1,
        sampleRate: 16_000,
        durationMs: 1000,
        hopMs: 20,
        pitch: [60],
        onsets: [],
    };
    await act(() => result.current.imitation.submitImitation(features));

    const send = vi.fn(() => true);
    act(() => result.current.setConnection((current) => ({ ...current, send })));
    act(() => result.current.handleServerMessage(imitating));

    expect(send).toHaveBeenCalledWith({
        type: "imitation_submitted",
        payload: { roundId: "r1", features },
    });
});
