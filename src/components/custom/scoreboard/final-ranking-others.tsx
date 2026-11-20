import PlayerAvatar from "@/components/custom/player-avatar";
import { displayName, type FinalRankingPlayer, formatPoints } from "@/lib/lobby/final-ranking";

type FinalRankingOthersProps = {
    players: FinalRankingPlayer[];
};

export default function FinalRankingOthers({ players }: Readonly<FinalRankingOthersProps>) {
    return (
        <ol aria-label="Suite du classement" className="flex w-full flex-col gap-2">
            {players.map((player) => (
                <li
                    key={player.id}
                    className="flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-3 py-2"
                >
                    <span className="w-6 font-mono font-bold text-foreground">{player.rank}</span>
                    <PlayerAvatar nickname={player.nickname} color={player.color} size="sm" />
                    <span className="flex-1 truncate font-bold text-foreground">
                        {displayName(player)}
                    </span>
                    <span className="font-mono text-sm font-bold text-foreground">
                        {formatPoints(player.total)}
                    </span>
                </li>
            ))}
        </ol>
    );
}
