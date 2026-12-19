import { nicknameOf, type RoomState } from "@/lib/lobby/room-state";
import { DEFAULT_PLAYER_COLOR, type PlayerColorId } from "@/lib/player-colors";
import type { PhaseChange, PhaseVote, VoteUpdate } from "@/lib/ws/protocol";

export type VoteRow = {
    playerId: string;
    name: string;
    color: PlayerColorId;
    takeUrl: string | null;
    votes: number;
    /** Part des votes, de 0 à 100. */
    percent: number;
    winner: boolean;
};

export function voteRows(vote: PhaseVote, roomState: RoomState | null): VoteRow[] {
    const total = Object.values(vote.counts).reduce((sum, count) => sum + count, 0);
    return vote.candidates.map(({ playerId, takeUrl }) => {
        const votes = vote.counts[playerId] ?? 0;
        return {
            playerId,
            name: nicknameOf(roomState, playerId),
            color:
                roomState?.players.find((player) => player.id === playerId)?.color ??
                DEFAULT_PLAYER_COLOR,
            takeUrl,
            votes,
            percent: total === 0 ? 0 : Math.round((votes / total) * 100),
            winner: vote.winnerIds.includes(playerId),
        };
    });
}

export function voteHeadline(vote: PhaseVote, roomState: RoomState | null): string {
    if (vote.status === "pending") return "Le vote du public va bientôt s'ouvrir";
    if (vote.status === "open") return "Le public vote";
    const winners = vote.winnerIds.map((id) => nicknameOf(roomState, id));
    if (winners.length === 0) return "Aucun vote du public pour cette manche";
    if (winners.length === 1) return `${winners[0]} remporte le vote du public`;
    return `Égalité du public entre ${winners.slice(0, -1).join(", ")} et ${winners.at(-1)}`;
}

export function withVoteCounts(
    game: PhaseChange | null,
    { roundId, counts }: VoteUpdate,
): PhaseChange | null {
    if (game?.round?.id !== roundId || game.round.vote?.status !== "open") return game;
    return { ...game, round: { ...game.round, vote: { ...game.round.vote, counts } } };
}
