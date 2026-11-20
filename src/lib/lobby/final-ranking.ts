import type { PlayerColorId } from "@/components/custom/color-picker";
import type { LeaderboardEntry, RoomPlayer } from "@/lib/ws/protocol";

export type FinalRankingPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    total: number;
    rank: number;
    isSelf: boolean;
};

const pointsFormat = new Intl.NumberFormat("fr-FR");
const namesFormat = new Intl.ListFormat("fr", { type: "conjunction" });

export const formatPoints = (total: number) => `${pointsFormat.format(total)} pts`;

export const displayName = (player: FinalRankingPlayer) =>
    player.isSelf ? `${player.nickname} (toi)` : player.nickname;

export function winnerTitle(players: FinalRankingPlayer[]) {
    const winners = players.filter((player) => player.rank === 1);
    if (winners.length === 0) return "Partie terminée !";
    if (winners.length > 1) {
        return `Égalité ! ${namesFormat.format(winners.map((winner) => winner.nickname))} gagnent la partie !`;
    }
    const [winner] = winners;
    return winner.isSelf ? "Tu gagnes la partie !" : `${winner.nickname} gagne la partie !`;
}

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
