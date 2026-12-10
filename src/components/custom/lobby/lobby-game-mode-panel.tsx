import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import AdvanceSelector from "./advance-selector";
import RoundsSelector from "./rounds-selector";

const GAME_MODES = [
    {
        id: "classic",
        label: "Classique",
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
        disabled: false,
    },
    {
        id: "chaos",
        label: "Chaos",
        description: "Deux sabotages par roue, et ils se cumulent. Pour les groupes sans dignité.",
        meta: "2 à 8 joueurs",
        disabled: true,
    },
    {
        id: "training",
        label: "Entraînement",
        description: "Sans roue ni sabotage. Pour chauffer ta voix seul·e avant de jouer.",
        meta: "Libre · 1 joueur",
        disabled: true,
    },
] as const;

type GameModeId = (typeof GAME_MODES)[number]["id"];

type LobbyGameModePanelProps = {
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    advance: "auto" | "manual";
    onAdvanceChange: (advance: "auto" | "manual") => void;
    disabled?: boolean;
};

const LobbyGameModePanel = ({
    rounds,
    onRoundsChange,
    advance,
    onAdvanceChange,
    disabled,
}: LobbyGameModePanelProps) => {
    const [selected, setSelected] = useState<GameModeId>("classic");

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
            {GAME_MODES.map((mode) => {
                const isSelected = mode.id === selected;
                return (
                    <button
                        key={mode.id}
                        type="button"
                        disabled={mode.disabled}
                        aria-pressed={isSelected}
                        onClick={() => setSelected(mode.id)}
                        className={cn(
                            "flex w-full flex-col gap-1.5 rounded-base border-2 border-border px-4.5 py-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                            mode.disabled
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
                            {mode.disabled ? (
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
            <AdvanceSelector value={advance} onChange={onAdvanceChange} disabled={disabled} />
            <RoundsSelector value={rounds} onChange={onRoundsChange} disabled={disabled} />
            <p className="text-sm text-muted-foreground">Chaque manche utilise un son différent.</p>
        </div>
    );
};

export default LobbyGameModePanel;
