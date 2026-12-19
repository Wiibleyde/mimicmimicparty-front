import SectionTitle from "@/components/custom/section-title";
import { gameModeInfo } from "@/lib/lobby/game-modes";
import type { GameModeId } from "@/lib/ws/protocol";
import GameModeContent from "./game-mode-content";

type LobbyGameModeSummaryProps = { mode: GameModeId; wheel: boolean };

const LobbyGameModeSummary = ({ mode, wheel }: LobbyGameModeSummaryProps) => (
    <section className="flex w-full flex-col gap-3">
        <SectionTitle aside="Choisi par l'hôte">Mode de jeu</SectionTitle>
        <div className="flex w-full gap-3 rounded-base border-2 border-border bg-chart-2 p-3 shadow-shadow">
            <GameModeContent info={gameModeInfo(mode)} />
        </div>
        <p className="text-sm text-muted-foreground">
            {wheel
                ? "Avec la roue des sabotages : avant chaque manche, elle tire un bonus ou déforme le son."
                : "Sans la roue des sabotages."}
        </p>
    </section>
);

export default LobbyGameModeSummary;
