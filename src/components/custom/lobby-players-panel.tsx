import { PLAYER_COLORS, type PlayerColorId } from "@/components/custom/color-picker";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const ROOM_CAPACITY = 8;

export type LobbyPlayer = {
    id: string;
    nickname: string;
    color: PlayerColorId;
    subline: string;
    badge?: { label: string; className: string };
};

type LobbyPlayersPanelProps = {
    players: LobbyPlayer[];
    editablePlayerId?: string;
    onEditPlayer?: () => void;
};

const colorClassName = (color: PlayerColorId) =>
    PLAYER_COLORS.find((c) => c.id === color)?.className ?? "bg-chart-1";

const LobbyPlayersPanel = ({ players, editablePlayerId, onEditPlayer }: LobbyPlayersPanelProps) => {
    const emptySlots = Math.max(ROOM_CAPACITY - players.length, 0);

    return (
        <div className="flex h-full w-90 shrink-0 flex-col gap-2.5 rounded-base border-2 border-border bg-secondary-background p-5 shadow-shadow">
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
                        {player.id === editablePlayerId && onEditPlayer ? (
                            <button
                                type="button"
                                onClick={onEditPlayer}
                                aria-label="Modifier ton pseudo et ta couleur"
                                className={cn(
                                    "flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-border font-bold text-base text-foreground",
                                    colorClassName(player.color),
                                )}
                            >
                                {player.nickname.charAt(0).toUpperCase()}
                            </button>
                        ) : (
                            <div
                                className={cn(
                                    "flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-border font-bold text-base text-foreground",
                                    colorClassName(player.color),
                                )}
                            >
                                {player.nickname.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex min-w-0 flex-1 flex-col">
                            <p className="font-bold text-base text-foreground">{player.nickname}</p>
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
                        <p className="text-base text-muted-foreground">En attente d'un joueur…</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LobbyPlayersPanel;
