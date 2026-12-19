import PlayerAvatar from "@/components/custom/player-avatar";
import { displayName, type FinalRankingPlayer, formatPoints } from "@/lib/lobby/final-ranking";
import { cn } from "@/lib/utils";
import TitleBadge from "./title-badge";

export const PODIUM_ORDERS = ["order-2", "order-1", "order-3"] as const;

const RANK_STEPS = [
    "h-40 bg-chart-1 lg:h-62",
    "h-27 bg-chart-3 lg:h-42",
    "h-20 bg-chart-2 lg:h-30",
] as const;

type FinalRankingPodiumProps = {
    players: FinalRankingPlayer[];
    revealOrder: string[];
};

export default function FinalRankingPodium({
    players,
    revealOrder,
}: Readonly<FinalRankingPodiumProps>) {
    return (
        <ol aria-label="Podium" className="mt-auto flex items-end justify-center gap-2.5 lg:gap-4">
            {players.map((player, index) => (
                <li
                    key={player.id}
                    className={cn(
                        "flex w-26 flex-col items-center gap-1.5 lg:w-42 lg:gap-2",
                        PODIUM_ORDERS[index],
                    )}
                >
                    {index === 0 && (
                        <img
                            src="/blob/win.svg"
                            alt=""
                            className="size-16 select-none lg:size-24"
                            draggable={false}
                        />
                    )}
                    <PlayerAvatar
                        nickname={player.nickname}
                        color={player.color}
                        avatarUrl={player.avatarUrl}
                    />
                    <p className="max-w-full truncate text-sm font-bold text-foreground lg:text-xl">
                        {displayName(player)}
                    </p>
                    {player.title && (
                        <TitleBadge
                            title={player.title}
                            revealIndex={revealOrder.indexOf(player.id)}
                        />
                    )}
                    <p className="font-mono text-xs font-bold text-foreground lg:text-base">
                        {formatPoints(player.total)}
                    </p>
                    <div
                        className={cn(
                            "flex w-full items-start justify-center rounded-base border-2 border-border pt-2 lg:pt-4",
                            RANK_STEPS[Math.min(player.rank, RANK_STEPS.length) - 1],
                        )}
                    >
                        <span className="font-grotesque text-5xl font-extrabold leading-none text-foreground lg:text-7xl">
                            {player.rank}
                        </span>
                    </div>
                </li>
            ))}
        </ol>
    );
}
