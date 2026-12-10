import { Badge } from "@/components/ui/badge";
import { gameModeCard } from "@/lib/lobby/game-modes";
import type { GameModeId } from "@/lib/ws/protocol";

type LobbyGameModeSummaryProps = {
    mode: GameModeId;
    hostLabel: string;
};

const LobbyGameModeSummary = ({ mode, hostLabel }: LobbyGameModeSummaryProps) => {
    const card = gameModeCard(mode);

    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
            <div className="flex w-full flex-col gap-1.5 rounded-base border-2 border-border bg-chart-2 px-4.5 py-3.5 shadow-shadow">
                <div className="flex w-full items-center justify-between">
                    <p className="font-grotesque text-2xl font-bold text-foreground">
                        {card.label}
                    </p>
                    <Badge className="bg-secondary-background">Choisi par {hostLabel}</Badge>
                </div>
                <p className="text-sm text-foreground">{card.description}</p>
                <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                    {card.meta}
                </p>
            </div>
            <p className="text-sm text-muted-foreground">
                Seul·e l'hôte peut changer le mode et le pack.
            </p>
        </div>
    );
};

export default LobbyGameModeSummary;
