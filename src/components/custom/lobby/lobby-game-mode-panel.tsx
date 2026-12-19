import { Badge } from "@/components/ui/badge";
import { GAME_MODES, type GameModeInfo, gameModeInfo } from "@/lib/lobby/game-modes";
import { cn } from "@/lib/utils";
import type { GameModeId } from "@/lib/ws/protocol";
import AdvanceSelector from "./advance-selector";
import RoundsSelector from "./rounds-selector";

type LobbyGameModePanelProps = {
    mode: GameModeId;
    onModeChange: (mode: GameModeId) => void;
    rounds: number;
    onRoundsChange: (rounds: number) => void;
    advance: "auto" | "manual";
    onAdvanceChange: (advance: "auto" | "manual") => void;
    disabled?: boolean;
};

type ModeButtonProps = {
    info: GameModeInfo;
    selected: boolean;
    disabled?: boolean;
    onSelect: () => void;
};

const ModeButton = ({ info, selected, disabled, onSelect }: ModeButtonProps) => (
    <button
        type="button"
        disabled={!info.playable || disabled}
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
            "flex w-full flex-col gap-1.5 rounded-base border-2 border-border px-4.5 py-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
            !info.playable
                ? "cursor-not-allowed bg-secondary-background opacity-50"
                : selected
                  ? "bg-chart-2 shadow-shadow"
                  : "bg-secondary-background hover:bg-chart-2/30",
        )}
    >
        <div className="flex w-full items-center justify-between">
            <p className="font-grotesque text-2xl font-bold text-foreground">{info.label}</p>
            {!info.playable ? (
                <Badge className="bg-background text-muted-foreground">Bientôt</Badge>
            ) : (
                selected && <Badge className="bg-secondary-background">Sélectionné</Badge>
            )}
        </div>
        <p className="text-sm text-foreground">{info.description}</p>
        <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
            {info.meta}
        </p>
    </button>
);

const LobbyGameModePanel = ({
    mode,
    onModeChange,
    rounds,
    onRoundsChange,
    advance,
    onAdvanceChange,
    disabled,
}: LobbyGameModePanelProps) => (
    <div className="flex w-full flex-col gap-3.5">
        <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
        {GAME_MODES.map((info) => (
            <ModeButton
                key={info.id}
                info={info}
                selected={info.id === mode}
                disabled={disabled}
                onSelect={() => onModeChange(info.id)}
            />
        ))}
        <AdvanceSelector value={advance} onChange={onAdvanceChange} disabled={disabled} />
        {gameModeInfo(mode).fixedRounds ? (
            <p className="text-sm text-muted-foreground">
                Une manche par joueur : chacun imite un son à son tour.
            </p>
        ) : (
            <>
                <RoundsSelector value={rounds} onChange={onRoundsChange} disabled={disabled} />
                <p className="text-sm text-muted-foreground">
                    Chaque manche utilise un son différent.
                </p>
            </>
        )}
    </div>
);

export default LobbyGameModePanel;
