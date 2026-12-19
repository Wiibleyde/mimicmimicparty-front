import { useCallback, useRef, useState } from "react";
import { EMPTY_STANDINGS, type Standings } from "@/lib/lobby/score-board";
import { withVoteCounts } from "@/lib/public-vote/vote-results";
import type {
    GameTitle,
    LeaderboardEntry,
    PhaseChange,
    ReadyProgress,
    VoteUpdate,
} from "@/lib/ws/protocol";

export function useLobbyGame() {
    const [game, setGame] = useState<PhaseChange | null>(null);
    const gameRef = useRef<PhaseChange | null>(null);
    const [standings, setStandings] = useState<Standings>(EMPTY_STANDINGS);
    const [titles, setTitles] = useState<GameTitle[]>([]);
    const [readyProgress, setReadyProgress] = useState<ReadyProgress | null>(null);

    const applyPhaseChange = useCallback((next: PhaseChange) => {
        const previousPhase = gameRef.current?.phase;
        gameRef.current = next;
        setGame(next);
        return previousPhase;
    }, []);

    const applyVoteUpdate = useCallback(
        (update: VoteUpdate) => setGame((current) => withVoteCounts(current, update)),
        [],
    );

    const clearGame = useCallback(() => {
        gameRef.current = null;
        setGame(null);
    }, []);

    const applyLeaderboard = useCallback((entries: LeaderboardEntry[]) => {
        const current = gameRef.current;
        const includesRound = current?.phase === "results" || current?.phase === "finished";
        setStandings({ roundId: includesRound ? (current.round?.id ?? null) : null, entries });
    }, []);

    const resetStandings = useCallback(() => {
        setStandings(EMPTY_STANDINGS);
        setTitles([]);
    }, []);

    return {
        game,
        gameRef,
        standings,
        titles,
        setTitles,
        readyProgress,
        setReadyProgress,
        applyPhaseChange,
        applyVoteUpdate,
        clearGame,
        applyLeaderboard,
        resetStandings,
    };
}
