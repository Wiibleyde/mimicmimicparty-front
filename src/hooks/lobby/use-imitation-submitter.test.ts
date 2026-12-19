import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PhaseChange, PhaseRound, SoundFeatures } from "@/lib/ws/protocol";
import { useImitationSubmitter } from "./use-imitation-submitter";

vi.mock("@/lib/sentry", () => ({ errorReporter: { warn: vi.fn(), capture: vi.fn() } }));

const features: SoundFeatures = {
    version: 1,
    sampleRate: 16_000,
    durationMs: 1000,
    hopMs: 20,
    pitch: [60],
    onsets: [],
};

const imitating = (round: Partial<PhaseRound> = {}) =>
    ({
        phase: "imitating",
        deadline: null,
        round: { id: "r1", chain: null, mystery: null, ...round },
    }) as PhaseChange;

const chainTurnOf = (activePlayerId: string) =>
    imitating({ chain: { activePlayerId, sourceUrl: null, links: [] } });

describe("useImitationSubmitter", () => {
    const send = vi.fn();
    const gameRef = { current: null as PhaseChange | null };

    const submit = async (game: PhaseChange) => {
        gameRef.current = game;
        const { result } = renderHook(() =>
            useImitationSubmitter({
                roomCode: "12345",
                sessionToken: "session-1",
                selfId: "me",
                gameRef,
                send,
                serverNow: Date.now,
            }),
        );
        await act(() => result.current.submitImitation(features));
        return result;
    };

    beforeEach(() => send.mockReset().mockReturnValue(true));

    it.each([
        { name: "the connection was closed", sent: false },
        { name: "the connection died without being detected", sent: true },
    ])("sends the imitation again after a reconnection when $name", async ({ sent }) => {
        send.mockReturnValueOnce(sent);
        const result = await submit(imitating());
        expect(send).toHaveBeenCalledTimes(1);

        gameRef.current = imitating();
        result.current.resendImitation();

        expect(send).toHaveBeenCalledTimes(2);
        expect(send).toHaveBeenLastCalledWith({
            type: "imitation_submitted",
            payload: { roundId: "r1", features },
        });
    });

    it.each([
        { name: "another round", game: imitating({ id: "r2" }) },
        { name: "the turn of another player", game: chainTurnOf("bob") },
        { name: "another phase", game: { ...imitating(), phase: "reveal" } as PhaseChange },
    ])("does not send the imitation again during $name", async ({ game }) => {
        const result = await submit(chainTurnOf("me"));

        gameRef.current = game;
        result.current.resendImitation();

        expect(send).toHaveBeenCalledTimes(1);
    });

    it("forgets the imitation once reset", async () => {
        const result = await submit(imitating());

        result.current.reset();
        result.current.resendImitation();

        expect(send).toHaveBeenCalledTimes(1);
    });
});
