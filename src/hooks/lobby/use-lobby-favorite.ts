import { useCallback, useRef, useState } from "react";
import type { FavoriteChoice } from "@/lib/lobby/favorites";
import type { ErrorCode, FavoriteResults } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

export function useLobbyFavorite(send: LobbyConnection["send"]) {
    const [choice, setChoice] = useState<FavoriteChoice | null>(null);
    const [results, setResults] = useState<FavoriteResults | null>(null);
    const choiceRef = useRef<FavoriteChoice | null>(null);

    const updateChoice = useCallback((next: FavoriteChoice | null) => {
        choiceRef.current = next;
        setChoice(next);
    }, []);

    const pick = useCallback(
        (roundId: string, playerId: string) => {
            const current = choiceRef.current;
            if (current?.roundId === roundId && current.playerId === playerId) return;
            if (!send({ type: "favorite", payload: { roundId, playerId } })) return;
            updateChoice({ roundId, playerId });
        },
        [send, updateChoice],
    );

    // Le back ne confirme pas un vote accepté : après un refus, on ne sait plus quel choix il
    // garde, alors on n'en affiche aucun plutôt qu'un choix peut-être refusé.
    const handleRefusal = useCallback(
        (code: ErrorCode) => {
            if (code !== "INVALID_FAVORITE") return false;
            updateChoice(null);
            return true;
        },
        [updateChoice],
    );

    const reset = useCallback(() => {
        updateChoice(null);
        setResults(null);
    }, [updateChoice]);

    return { choice, results, pick, applyResults: setResults, handleRefusal, reset };
}
