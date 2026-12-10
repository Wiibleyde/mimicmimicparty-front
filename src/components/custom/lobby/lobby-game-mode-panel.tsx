import { Badge } from "@/components/ui/badge";
import { GAME_MODES } from "@/lib/lobby/game-modes";
import { cn } from "@/lib/utils";
import type { GameModeId } from "@/lib/ws/protocol";
import RoundsSelector from "./rounds-selector";

type LobbyGameModePanelProps = {
    mode: GameModeId;
    onModeChange: (mode: GameModeId) => void;
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    disabled?: boolean;
};

const LobbyGameModePanel = ({
    mode: selected,
    onModeChange,
    rounds,
    onRoundsChange,
    disabled,
}: LobbyGameModePanelProps) => {
    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
            {GAME_MODES.map((mode) => {
                const isSelected = mode.id === selected;
                const unavailable = !mode.playable;
                return (
                    <button
                        key={mode.id}
                        type="button"
                        disabled={unavailable || disabled}
                        aria-pressed={isSelected}
                        onClick={() => onModeChange(mode.id)}
                        className={cn(
                            "flex w-full flex-col gap-1.5 rounded-base border-2 border-border px-4.5 py-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                            unavailable
                                ? "cursor-not-allowed bg-secondary-background opacity-50"
                                : isSelected
                                  ? "bg-chart-2 shadow-shadow"
                                  : "bg-secondary-background hover:bg-chart-2/30",
                        )}
                    >
                        <div className="flex w-full items-center justify-between">
                            <p className="font-grotesque text-2xl font-bold text-foreground">
                                {mode.label}
                            </p>
                            {unavailable ? (
                                <Badge className="bg-background text-muted-foreground">
                                    Bientôt
                                </Badge>
                            ) : (
                                isSelected && (
                                    <Badge className="bg-secondary-background">Sélectionné</Badge>
                                )
                            )}
                        </div>
                        <p className="text-sm text-foreground">{mode.description}</p>
                        <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                            {mode.meta}
                        </p>
                    </button>
                );
            })}
            <RoundsSelector value={rounds} onChange={onRoundsChange} disabled={disabled} />
            <p className="text-sm text-muted-foreground">Chaque manche utilise un son différent.</p>
        </div>
    );
};

export default LobbyGameModePanel;
