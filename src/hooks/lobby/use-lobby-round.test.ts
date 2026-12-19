import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PhaseChange, PhaseRound } from "@/lib/ws/protocol";
import { useLobbyRound } from "./use-lobby-round";

vi.mock("@/hooks/audio/use-round-playback", () => ({
    useRoundPlayback: () => ({ roundId: null, status: "pending", duration: 0 }),
}));
vi.mock("@/hooks/audio/use-sound-preload", () => ({
    useSoundPreload: () => ({ roundId: null, status: "loading", slow: false }),
}));

const baseConnection = { status: "open" as const, serverNow: () => Date.now() };

function revealGame(overrides: Partial<PhaseRound> & { roundId?: string } = {}): PhaseChange {
    const { roundId, ...roundOverrides } = overrides;
    const round: PhaseRound = {
        id: roundId ?? "r1",
        index: 0,
        total: 3,
        rule: "echo",
        soundId: "s1",
        soundUrl: "/sounds/s1/playback.mp3",
        startAt: null,
        skippedIds: [],
        revealOrder: ["a", "b"],
        revealedPlayerId: "a",
        takeUrl: null,
        revealedScore: null,
        revealedTotal: null,
        scores: {},
        mode: "classic",
        chain: null,
        mystery: null,
        vote: null,
        ...roundOverrides,
    };
    return { phase: "reveal", round, deadline: null };
}

const imitating = (deadline: number) =>
    ({ phase: "imitating", round: null, deadline }) satisfies PhaseChange;

describe("useLobbyRound controls", () => {
    it("onNext envoie next", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() =>
            useLobbyRound({
                game: null,
                readyProgress: null,
                selfId: "a",
                connection: { ...baseConnection, send },
            }),
        );
        act(() => result.current.onNext());
        expect(send).toHaveBeenCalledWith({ type: "next" });
    });

    it("bloque Suivant jusqu'au prochain phase_changed, même à étape identique", () => {
        const connection = { ...baseConnection, send: vi.fn(() => true) };
        const { result, rerender } = renderHook(
            ({ game }) => useLobbyRound({ game, readyProgress: null, selfId: "a", connection }),
            { initialProps: { game: revealGame() } },
        );
        const sameGame = revealGame();
        rerender({ game: sameGame });
        expect(result.current.advancing).toBe(false);

        act(() => result.current.onNext());
        rerender({ game: sameGame });
        expect(result.current.advancing).toBe(true);

        rerender({ game: revealGame() });
        expect(result.current.advancing).toBe(false);
    });

    it("laisse Suivant actif si l'envoi échoue", () => {
        const connection = { ...baseConnection, send: vi.fn(() => false) };
        const game = revealGame();
        const { result } = renderHook(() =>
            useLobbyRound({ game, readyProgress: null, selfId: "a", connection }),
        );
        act(() => result.current.onNext());
        expect(result.current.advancing).toBe(false);
    });

    it("onRevealPlayer envoie reveal_player avec le bon joueur", () => {
        const send = vi.fn(() => true);
        const { result } = renderHook(() =>
            useLobbyRound({
                game: null,
                readyProgress: null,
                selfId: "a",
                connection: { ...baseConnection, send },
            }),
        );
        act(() => result.current.onRevealPlayer("bob"));
        expect(send).toHaveBeenCalledWith({
            type: "reveal_player",
            payload: { playerId: "bob" },
        });
    });
});

describe("useLobbyRound isFirstReveal", () => {
    const send = vi.fn(() => true);

    it("est vrai pour le premier joueur révélé d'une manche", () => {
        const { result } = renderHook(() =>
            useLobbyRound({
                game: revealGame({ revealedPlayerId: "a" }),
                readyProgress: null,
                selfId: "self",
                connection: { ...baseConnection, send },
            }),
        );

        expect(result.current.isFirstReveal).toBe(true);
    });

    it("redevient faux en revenant sur un joueur déjà révélé", () => {
        const { result, rerender } = renderHook(
            ({ game }) =>
                useLobbyRound({
                    game,
                    readyProgress: null,
                    selfId: "self",
                    connection: { ...baseConnection, send },
                }),
            { initialProps: { game: revealGame({ revealedPlayerId: "a" }) } },
        );
        expect(result.current.isFirstReveal).toBe(true);

        rerender({ game: revealGame({ revealedPlayerId: "b" }) });
        expect(result.current.isFirstReveal).toBe(true);

        rerender({ game: revealGame({ revealedPlayerId: "a" }) });
        expect(result.current.isFirstReveal).toBe(false);
    });

    it("réinitialise le suivi pour une nouvelle manche", () => {
        const { result, rerender } = renderHook(
            ({ game }) =>
                useLobbyRound({
                    game,
                    readyProgress: null,
                    selfId: "self",
                    connection: { ...baseConnection, send },
                }),
            {
                initialProps: {
                    game: revealGame({ roundId: "r1", revealedPlayerId: "a" }),
                },
            },
        );
        expect(result.current.isFirstReveal).toBe(true);

        rerender({ game: revealGame({ roundId: "r2", revealedPlayerId: "a" }) });

        expect(result.current.isFirstReveal).toBe(true);
    });
});

describe("useLobbyRound", () => {
    it("takes the countdown out of the time left to record", () => {
        const connection = {
            status: "open" as const,
            send: vi.fn(),
            serverNow: () => 1000,
        };
        const { result } = renderHook(() =>
            useLobbyRound({
                game: imitating(16_000),
                readyProgress: null,
                selfId: "me",
                connection,
            }),
        );

        expect(result.current.imitatingMaxSeconds).toBe(12);
    });
});
