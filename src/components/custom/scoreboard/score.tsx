import Player from "./score-row";

export interface ScorePlayer {
    name: string;
    score: number;
    color?: string;
    avatarUrl?: string | null;
    badge?: React.ReactNode;
    /** Points gagnés dans la manche en cours, `null` sans prise ou avant sa révélation. */
    roundScore?: number | null;
    highlighted?: boolean;
    focused?: boolean;
    playerId?: string;
    selectable?: boolean;
}

interface ScoreProps {
    players: ScorePlayer[];
    onSelectPlayer?: (playerId: string) => void;
}

const Score = ({ players, onSelectPlayer }: ScoreProps) => (
    <aside
        aria-label="Scores"
        className="flex w-full shrink-0 flex-col gap-3 lg:w-72 lg:rounded-base lg:border-2 lg:border-border lg:bg-secondary-background lg:p-4 lg:shadow-shadow"
    >
        <h2 className="font-grotesque text-xl font-extrabold text-foreground max-lg:sr-only">
            Scores
        </h2>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:p-0">
            {players.map((player) => {
                const { playerId } = player;
                const row = (
                    <Player
                        name={player.name}
                        score={player.score}
                        color={player.color ?? "bg-main"}
                        avatarUrl={player.avatarUrl}
                        badge={player.badge}
                        highlighted={player.highlighted}
                        focused={player.focused}
                    />
                );
                return (
                    <li key={player.name} className="shrink-0 lg:w-full">
                        {onSelectPlayer && player.selectable && playerId ? (
                            <button
                                type="button"
                                className="w-full rounded-base text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                                aria-label={`Réécouter la prise de ${player.name}`}
                                onClick={() => onSelectPlayer(playerId)}
                            >
                                {row}
                            </button>
                        ) : (
                            row
                        )}
                    </li>
                );
            })}
        </ul>
    </aside>
);

export default Score;
