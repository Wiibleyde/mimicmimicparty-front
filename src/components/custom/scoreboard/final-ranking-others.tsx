import PlayerAvatar from "@/components/custom/player-avatar";
import { displayName, type FinalRankingPlayer, formatPoints } from "@/lib/lobby/final-ranking";
import TitleBadge from "./title-badge";

type FinalRankingOthersProps = {
    players: FinalRankingPlayer[];
    revealOrder: string[];
};

export default function FinalRankingOthers({
    players,
    revealOrder,
}: Readonly<FinalRankingOthersProps>) {
    return (
        <ol aria-label="Suite du classement" className="flex w-full flex-col gap-2">
            {players.map((player) => (
                <li
                    key={player.id}
                    className="flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-3 py-2"
                >
                    <span className="w-6 font-mono font-bold text-foreground">{player.rank}</span>
                    <PlayerAvatar
                        nickname={player.nickname}
                        color={player.color}
                        avatarUrl={player.avatarUrl}
                        size="sm"
                    />
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="max-w-full truncate font-bold text-foreground">
                            {displayName(player)}
                        </span>
                        {player.title && (
                            <TitleBadge
                                title={player.title}
                                revealIndex={revealOrder.indexOf(player.id)}
                            />
                        )}
                    </div>
                    <span className="font-mono text-sm font-bold text-foreground">
                        {formatPoints(player.total)}
                    </span>
                </li>
            ))}
        </ol>
    );
}
