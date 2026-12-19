import SectionTitle from "@/components/custom/section-title";
import { GAME_MODES } from "@/lib/lobby/game-modes";
import { cn } from "@/lib/utils";
import type { GameModeId } from "@/lib/ws/protocol";
import GameModeContent from "./game-mode-content";

type LobbyGameModePanelProps = {
    mode: GameModeId;
    onModeChange: (mode: GameModeId) => void;
    disabled?: boolean;
};

const LobbyGameModePanel = ({ mode, onModeChange, disabled }: LobbyGameModePanelProps) => (
    <section className="flex w-full flex-col gap-3">
        <SectionTitle>Mode de jeu</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {GAME_MODES.map((info) => (
                <button
                    key={info.id}
                    type="button"
                    disabled={!info.playable || disabled}
                    aria-pressed={info.id === mode}
                    onClick={() => onModeChange(info.id)}
                    className={cn(
                        "flex w-full gap-3 rounded-base border-2 border-border p-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                        info.id === mode
                            ? "bg-chart-2 shadow-shadow"
                            : "bg-secondary-background enabled:hover:bg-chart-2/30",
                    )}
                >
                    <GameModeContent info={info} />
                </button>
            ))}
        </div>
    </section>
);

export default LobbyGameModePanel;
