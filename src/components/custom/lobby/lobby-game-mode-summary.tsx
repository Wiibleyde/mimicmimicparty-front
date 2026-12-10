import { Badge } from "@/components/ui/badge";

type LobbyGameModeSummaryProps = {
    hostLabel: string;
};

const LobbyGameModeSummary = ({ hostLabel }: LobbyGameModeSummaryProps) => {
    return (
        <div className="flex w-full flex-col gap-3.5">
            <p className="font-grotesque text-2xl font-bold text-foreground">Mode de jeu</p>
            <div className="flex w-full flex-col gap-1.5 rounded-base border-2 border-border bg-chart-2 px-4.5 py-3.5 shadow-shadow">
                <div className="flex w-full items-center justify-between">
                    <p className="font-grotesque text-2xl font-bold text-foreground">Classique</p>
                    <Badge className="bg-secondary-background">Choisi par {hostLabel}</Badge>
                </div>
                <p className="text-sm text-foreground">
                    Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.
                </p>
                <p className="font-mono text-xs uppercase tracking-[1.44px] text-muted-foreground">
                    2 à 8 joueurs
                </p>
            </div>
            <p className="text-sm text-muted-foreground">
                Seul·e l'hôte peut changer le mode, le pack et l'enchaînement.
            </p>
        </div>
    );
};

export default LobbyGameModeSummary;
