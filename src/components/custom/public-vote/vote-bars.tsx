import { playerColorClassName } from "@/lib/player-colors";
import type { VoteRow } from "@/lib/public-vote/vote-results";
import { cn } from "@/lib/utils";

type VoteBarsProps = {
    rows: VoteRow[];
    renderActions?: (row: VoteRow) => React.ReactNode;
};

/** Tailles en `em` : l'overlay les adapte à la source OBS par sa taille de police. */
const VoteBars = ({ rows, renderActions }: VoteBarsProps) => (
    <ul aria-label="Votes du public" className="flex w-full flex-col gap-[0.75em]">
        {rows.map((row) => (
            <li
                key={row.playerId}
                className={cn(
                    "flex flex-col gap-[0.5em] rounded-base border-2 border-border bg-secondary-background p-[0.75em] text-foreground",
                    row.winner && "bg-chart-2 shadow-shadow",
                )}
            >
                <div className="flex items-center justify-between gap-[0.75em] text-[1em] font-bold">
                    <span className="min-w-0 truncate">
                        {row.winner && "🏆 "}
                        {row.name}
                    </span>
                    <span className="shrink-0">
                        {row.votes} {row.votes > 1 ? "votes" : "vote"} · {row.percent} %
                    </span>
                </div>
                <div className="h-[0.75em] overflow-hidden rounded-full border-2 border-border bg-background">
                    <div
                        className={cn(
                            "h-full transition-[width] duration-300 motion-reduce:transition-none",
                            playerColorClassName(row.color),
                        )}
                        style={{ width: `${row.percent}%` }}
                    />
                </div>
                {renderActions?.(row)}
            </li>
        ))}
    </ul>
);

export default VoteBars;
