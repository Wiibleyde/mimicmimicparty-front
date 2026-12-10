import { useCallback, useRef, useState } from "react";
import { type FavoriteChoice, isFavoriteRefusal } from "@/lib/lobby/favorites";
import type { ErrorCode, FavoriteResults } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

export function useLobbyFavorite(send: LobbyConnection["send"]) {
    const [choice, setChoice] = useState<FavoriteChoice | null>(null);
    const [results, setResults] = useState<FavoriteResults | null>(null);
    const choiceRef = useRef<FavoriteChoice | null>(null);
    const previousRef = useRef<FavoriteChoice | null>(null);
    const pendingRef = useRef(false);

    const updateChoice = useCallback((next: FavoriteChoice | null) => {
        choiceRef.current = next;
        setChoice(next);
    }, []);

    const pick = useCallback(
        (roundId: string, playerId: string) => {
            const current = choiceRef.current;
            if (current?.roundId === roundId && current.playerId === playerId) return;
            if (!send({ type: "favorite", payload: { roundId, playerId } })) return;
            previousRef.current = current;
            pendingRef.current = true;
            updateChoice({ roundId, playerId });
        },
        [send, updateChoice],
    );

    // Le back ne confirme pas un vote accepté : un refus arrive avant la phase suivante.
    const handleRefusal = useCallback(
        (code: ErrorCode) => {
            if (!pendingRef.current || !isFavoriteRefusal(code)) return false;
            pendingRef.current = false;
            updateChoice(previousRef.current);
            return true;
        },
        [updateChoice],
    );

    const onPhaseChanged = useCallback(() => {
        pendingRef.current = false;
    }, []);

    const reset = useCallback(() => {
        pendingRef.current = false;
        updateChoice(null);
        setResults(null);
    }, [updateChoice]);

    return {
        choice,
        results,
        pick,
        applyResults: setResults,
        handleRefusal,
        onPhaseChanged,
        reset,
    };
}
