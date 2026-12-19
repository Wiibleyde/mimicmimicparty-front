import type { LeaderboardEntry, PhaseRound, RoomPlayer } from "@/lib/ws/protocol";

/** Dernier `leaderboard` reçu, avec la manche en cours à sa réception (il inclut alors ses scores). */
export type Standings = { roundId: string | null; entries: LeaderboardEntry[] };

export const EMPTY_STANDINGS: Standings = { roundId: null, entries: [] };

export type ScoreBoardRow = {
    id: string;
    nickname: string;
    color: RoomPlayer["color"];
    avatarUrl: string | null;
    isSelf: boolean;
    total: number;
    roundScore: number | null;
    awaitingReveal: boolean;
};

export function scoreBoard(
    players: RoomPlayer[],
    standings: Standings,
    round: PhaseRound | null,
    selfId: string | undefined,
): ScoreBoardRow[] {
    const roundScores = round?.scores ?? {};
    const standingsIncludeRound = round !== null && standings.roundId === round.id;
    return players.map((player) => {
        const cumulative =
            standings.entries.find((entry) => entry.playerId === player.id)?.total ?? 0;
        const hasTake = round?.revealOrder.includes(player.id) ?? false;
        const roundScore = hasTake ? (roundScores[player.id] ?? null) : null;
        return {
            id: player.id,
            nickname: player.nickname,
            color: player.color,
            avatarUrl: player.avatarUrl,
            isSelf: player.id === selfId,
            total: standingsIncludeRound ? cumulative : cumulative + (roundScore ?? 0),
            roundScore,
            awaitingReveal: hasTake && roundScore === null,
        };
    });
}
