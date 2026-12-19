import type { PlayerColorId } from "@/lib/player-colors";
import type { GameTitle, GameTitleId, LeaderboardEntry, RoomPlayer } from "@/lib/ws/protocol";
import { GAME_TITLE_LABELS, titleOf } from "./game-titles";

export type FinalRankingPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    avatarUrl?: string | null;
    total: number;
    rank: number;
    isSelf: boolean;
    title?: GameTitleId;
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

/** Les titres se révèlent du dernier au premier du classement. */
export const titleRevealOrder = (players: FinalRankingPlayer[]): string[] =>
    players
        .filter((player) => player.title)
        .map((player) => player.id)
        .reverse();

export function recapText(players: FinalRankingPlayer[]): string {
    const lines = players.map(({ rank, nickname, total, title }) => {
        const line = `${rank}. ${nickname} - ${formatPoints(total)}`;
        return title ? `${line} - ${GAME_TITLE_LABELS[title]}` : line;
    });
    return ["MimicMimicParty", ...lines].join("\n");
}

export function toFinalRanking(
    entries: LeaderboardEntry[],
    players: RoomPlayer[],
    selfId: string | undefined,
    titles: GameTitle[] = [],
): FinalRankingPlayer[] {
    return entries.flatMap((entry) => {
        const player = players.find((candidate) => candidate.id === entry.playerId);
        if (!player) return [];
        return [
            {
                id: player.id,
                nickname: player.nickname,
                color: player.color,
                avatarUrl: player.avatarUrl,
                total: entry.total,
                rank: entry.rank,
                isSelf: player.id === selfId,
                title: titleOf(titles, player.id),
            },
        ];
    });
}
