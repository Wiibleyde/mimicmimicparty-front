import PlayerAvatar from "@/components/custom/player-avatar";
import SectionTitle from "@/components/custom/section-title";
import { Badge } from "@/components/ui/badge";
import type { LobbyPlayer } from "@/lib/lobby/waiting-room";

const ROOM_CAPACITY = 8;

const LobbyPlayersPanel = ({ players }: { players: LobbyPlayer[] }) => (
    <section className="flex w-full flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow">
        <SectionTitle aside={`${players.length} / ${ROOM_CAPACITY}`}>Joueurs</SectionTitle>
        <ul className="flex flex-col gap-2">
            {players.map((player) => (
                <li key={player.id} className="flex items-center gap-3">
                    <PlayerAvatar
                        nickname={player.nickname}
                        color={player.color}
                        avatarUrl={player.avatarUrl}
                        size="sm"
                    />
                    <p className="min-w-0 flex-1 truncate font-bold text-foreground">
                        {player.nickname}
                        {player.isSelf && (
                            <span className="font-medium text-muted-foreground"> (toi)</span>
                        )}
                    </p>
                    {player.badge && (
                        <Badge className={player.badge.className}>{player.badge.label}</Badge>
                    )}
                </li>
            ))}
        </ul>
    </section>
);

export default LobbyPlayersPanel;
