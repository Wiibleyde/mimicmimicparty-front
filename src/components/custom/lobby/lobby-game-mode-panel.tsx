import { Badge } from "@/components/ui/badge";
import { AVAILABLE_MODES, type GameModeCard, UPCOMING_MODES } from "@/lib/lobby/game-modes";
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

type ModeButtonProps = {
    card: GameModeCard;
    selected: boolean;
    upcoming: boolean;
    disabled?: boolean;
    onSelect?: () => void;
};

const ModeButton = ({ card, selected, upcoming, disabled, onSelect }: ModeButtonProps) => (
    <button
        type="button"
        disabled={upcoming || disabled}
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
            "flex w-full flex-col gap-1.5 rounded-base border-2 border-border px-4.5 py-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
            upcoming
                ? "cursor-not-allowed bg-secondary-background opacity-50"
                : selected
                  ? "bg-chart-2 shadow-shadow"
                  : "bg-secondary-background hover:bg-chart-2/30",
        )}
    >
        <div className="flex w-full items-center justify-between">
            <p className="font-grotesque text-2xl font-bold text-foreground">{card.label}</p>
            {upcoming ? (
                <Badge className="bg-background text-muted-foreground">Bientôt</Badge>
            ) : (
                selected && <Badge className="bg-secondary-background">Sélectionné</Badge>
            )}
        </div>
        <p className="text-sm text-foreground">{card.description}</p>
        <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
            {card.meta}
        </p>
    </button>
);

const LobbyGameModePanel = ({
    mode,
    onModeChange,
    rounds,
    onRoundsChange,
    disabled,
}: LobbyGameModePanelProps) => (
    <div className="flex w-full flex-col gap-3.5">
        <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
        {AVAILABLE_MODES.map((card) => (
            <ModeButton
                key={card.id}
                card={card}
                selected={card.id === mode}
                upcoming={false}
                disabled={disabled}
                onSelect={() => onModeChange(card.id)}
            />
        ))}
        {UPCOMING_MODES.map((card) => (
            <ModeButton key={card.id} card={card} selected={false} upcoming />
        ))}
        <RoundsSelector value={rounds} onChange={onRoundsChange} disabled={disabled} />
        <p className="text-sm text-muted-foreground">Chaque manche utilise un son différent.</p>
    </div>
);

export default LobbyGameModePanel;
