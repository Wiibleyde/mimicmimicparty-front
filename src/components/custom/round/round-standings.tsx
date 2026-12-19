import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import Player from "@/components/custom/scoreboard/score-row";

const RoundStandings = ({ players }: { players: ScorePlayer[] }) => {
    const ranked = [...players].sort((a, b) => b.score - a.score);

    return (
        <ol aria-label="Classement" className="flex w-full max-w-lg flex-col gap-2">
            {ranked.map((player) => (
                <li key={player.name} className="flex items-center gap-3">
                    <span className="w-6 shrink-0 text-center font-grotesque text-2xl font-extrabold text-foreground">
                        {ranked.findIndex(({ score }) => score === player.score) + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                        <Player
                            name={player.name}
                            score={player.score}
                            color={player.color ?? "bg-main"}
                            avatarUrl={player.avatarUrl}
                            highlighted={player.highlighted}
                            badge={player.badge}
                        />
                    </div>
                </li>
            ))}
        </ol>
    );
};

export default RoundStandings;
