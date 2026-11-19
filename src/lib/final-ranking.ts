import type { FinalRankingPlayer } from "@/components/custom/final-ranking-screen";
import type { LeaderboardEntry, RoomPlayer } from "@/lib/ws/protocol";

export function toFinalRanking(
    entries: LeaderboardEntry[],
    players: RoomPlayer[],
    selfId: string | undefined,
): FinalRankingPlayer[] {
    return entries.flatMap((entry) => {
        const player = players.find((candidate) => candidate.id === entry.playerId);
        if (!player) return [];
        return [
            {
                id: player.id,
                nickname: player.nickname,
                color: player.color,
                total: entry.total,
                rank: entry.rank,
                isSelf: player.id === selfId,
            },
        ];
    });
}
