import PlayerAvatar from "@/components/custom/player-avatar";
import { Badge } from "@/components/ui/badge";
import type { LobbyPlayer } from "@/lib/lobby/waiting-room";

const ROOM_CAPACITY = 8;

type LobbyPlayersPanelProps = {
    players: LobbyPlayer[];
    speakingIds: string[];
};

const LobbyPlayersPanel = ({ players, speakingIds }: LobbyPlayersPanelProps) => {
    const emptySlots = players.length < ROOM_CAPACITY ? 1 : 0;

    return (
        <div className="flex w-full shrink-0 flex-col gap-2.5 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow lg:h-full lg:w-90">
            <div className="flex w-full items-center justify-between text-foreground">
                <p className="font-grotesque text-2xl font-bold">Joueurs</p>
                <p className="font-mono text-xl font-bold">
                    {players.length} / {ROOM_CAPACITY}
                </p>
            </div>

            <div className="flex w-full min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
                {players.map((player) => (
                    <div
                        key={player.id}
                        className="flex w-full shrink-0 items-center gap-3 rounded-base border-2 border-border bg-secondary-background px-3 py-2.5"
                    >
                        <PlayerAvatar
                            nickname={player.nickname}
                            color={player.color}
                            avatarUrl={player.avatarUrl}
                            speaking={speakingIds.includes(player.id)}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                            <p className="truncate font-bold text-base text-foreground">
                                {player.nickname}
                            </p>
                            <p className="text-sm text-muted-foreground">{player.subline}</p>
                        </div>
                        {player.badge && (
                            <Badge className={player.badge.className}>{player.badge.label}</Badge>
                        )}
                    </div>
                ))}

                {Array.from({ length: emptySlots }, (_, index) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: places vides statiques, jamais réordonnées
                        key={index}
                        className="flex w-full shrink-0 items-center gap-3 rounded-base border-2 border-dashed border-border px-3 py-2.5"
                    >
                        <div className="size-10 shrink-0 rounded-full border-2 border-dashed border-border" />
                        <p className="text-base text-muted-foreground">Place libre</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LobbyPlayersPanel;
