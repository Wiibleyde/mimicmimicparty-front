import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";
import type { RoomState } from "@/lib/lobby/room-state";
import { nextRevealedIdOf } from "@/lib/lobby/round-view";
import { type ScoreBoardRow, type Standings, scoreBoard } from "@/lib/lobby/score-board";
import { playerColorClassName } from "@/lib/player-colors";
import type { PhaseRound } from "@/lib/ws/protocol";

type ScorePlayersInput = {
    roomState: RoomState | null;
    standings: Standings;
    round: PhaseRound | null;
    selfId: string | undefined;
    showRoundResults: boolean;
    revealNavigable: boolean;
    fallbackSelf: Pick<ScorePlayer, "name" | "color">;
};

function roundResultBadge({ roundScore, awaitingReveal }: ScoreBoardRow) {
    if (roundScore !== null) {
        return <Badge className="bg-chart-4">+{Math.round(roundScore)}</Badge>;
    }
    if (awaitingReveal) return <Badge className="bg-secondary-background">À venir</Badge>;
    return <Badge className="bg-secondary-background text-muted-foreground">Pas de prise</Badge>;
}

export function toScorePlayers({
    roomState,
    standings,
    round,
    selfId,
    showRoundResults,
    revealNavigable,
    fallbackSelf,
}: ScorePlayersInput): ScorePlayer[] {
    if (!roomState) return [{ ...fallbackSelf, score: 0, highlighted: true }];
    const nextRevealedId = nextRevealedIdOf(round);
    return scoreBoard(roomState.players, standings, round, selfId).map((row) => ({
        name: row.isSelf ? `${row.nickname} (toi)` : row.nickname,
        score: Math.round(row.total),
        color: playerColorClassName(row.color),
        avatarUrl: row.avatarUrl,
        highlighted: row.isSelf,
        focused: row.id === round?.revealedPlayerId,
        badge: showRoundResults && !round?.mystery ? roundResultBadge(row) : undefined,
        playerId: row.id,
        selectable:
            revealNavigable &&
            row.id !== round?.revealedPlayerId &&
            (row.roundScore !== null || row.id === nextRevealedId),
    }));
}
