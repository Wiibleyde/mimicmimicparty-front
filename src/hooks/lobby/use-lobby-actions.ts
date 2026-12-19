import { useCallback, useEffect, useState } from "react";
import { unlockAudio } from "@/lib/audio/unlock-audio";
import {
    CONNECTION_CLOSED_MESSAGE,
    replayErrorMessage,
    startErrorMessage,
} from "@/lib/lobby/error-messages";
import { DEFAULT_ROUNDS } from "@/lib/lobby/rounds";
import type { ErrorCode } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

export function useLobbyActions({ status, send }: Pick<LobbyConnection, "status" | "send">) {
    const [rounds, setRounds] = useState(DEFAULT_ROUNDS);
    const [advance, setAdvance] = useState<"auto" | "manual">("auto");
    const [starting, setStarting] = useState(false);
    const [startError, setStartError] = useState<string | null>(null);
    const [replaying, setReplaying] = useState(false);
    const [replayError, setReplayError] = useState<string | null>(null);

    useEffect(() => {
        if (status !== "open") {
            setStarting(false);
            setReplaying(false);
        }
    }, [status]);

    const startGame = () => {
        setStartError(null);
        unlockAudio();
        if (send({ type: "start_game", payload: { rounds, advance } })) {
            setStarting(true);
            return;
        }
        setStartError(CONNECTION_CLOSED_MESSAGE);
    };

    const playAgain = () => {
        setReplayError(null);
        if (send({ type: "play_again" })) {
            setReplaying(true);
            return;
        }
        setReplayError(CONNECTION_CLOSED_MESSAGE);
    };

    const onPhaseChanged = useCallback(() => setStarting(false), []);

    const resetForNextGame = useCallback(() => {
        setReplaying(false);
        setReplayError(null);
        setStartError(null);
    }, []);

    const onActionRefused = useCallback(
        (
            error: { code: ErrorCode; message: string },
            gameFinished: boolean,
            fixedRounds: boolean,
        ) => {
            if (gameFinished) {
                const description = replayErrorMessage(error.code);
                if (description) {
                    setReplaying(false);
                    setReplayError(description);
                }
                return;
            }
            const description = startErrorMessage(error.code, error.message, fixedRounds);
            setStarting(false);
            if (description) setStartError(description);
        },
        [],
    );

    return {
        rounds,
        setRounds,
        advance,
        setAdvance,
        starting,
        startError,
        replaying,
        replayError,
        startGame,
        playAgain,
        onPhaseChanged,
        resetForNextGame,
        onActionRefused,
    };
}
