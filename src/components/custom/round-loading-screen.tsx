import PageLayout from "@/components/custom/pagelayout";
import { Button } from "@/components/ui/button";
import type { SoundPreloadStatus } from "@/hooks/use-sound-preload";

const BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

type RoundLoadingScreenProps = {
    roundNumber: number;
    roundTotal: number;
    started: boolean;
    status: SoundPreloadStatus;
    slow: boolean;
    readyCount: number;
    playerCount: number;
    onRetry: () => void;
};

function statusMessage({
    started,
    status,
    slow,
}: Pick<RoundLoadingScreenProps, "started" | "status" | "slow">) {
    if (started) return "La manche commence.";
    if (status === "loaded") return "Son prêt. On attend les autres joueurs…";
    if (slow) {
        return "Le chargement prend plus de temps que prévu. La manche démarrera quand même dans quelques secondes.";
    }
    return "Chargement du son…";
}

const RoundLoadingScreen = ({
    roundNumber,
    roundTotal,
    started,
    status,
    slow,
    readyCount,
    playerCount,
    onRetry,
}: RoundLoadingScreenProps) => {
    const percent = playerCount > 0 ? Math.round((readyCount / playerCount) * 100) : 0;
    const failed = !started && status === "error";

    return (
        <PageLayout className="flex w-full flex-1 flex-col px-5 md:items-center md:justify-center md:px-12">
            <div className="flex w-full flex-1 flex-col gap-5 md:w-[520px] md:flex-none md:gap-[22px] md:rounded-base md:border-2 md:border-border md:bg-secondary-background md:px-10 md:py-9 md:shadow-shadow">
                <div className="flex items-center gap-1" aria-hidden="true">
                    {BAR_HEIGHTS.map((height, index) => (
                        <div
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                            key={index}
                            className="w-1.5 shrink-0 origin-center animate-sound-wave rounded-[3px] bg-main"
                            style={{ height, animationDelay: `${index * 0.12}s` }}
                        />
                    ))}
                </div>
                <h1 className="font-grotesque text-5xl font-bold leading-[1.1] tracking-[-0.48px] text-foreground">
                    {started ? "C'est parti !" : "Préparation de la manche"}
                </h1>
                <p className="font-bold text-base text-foreground">
                    Manche {roundNumber} / {roundTotal}
                </p>

                {failed ? (
                    <div
                        role="alert"
                        className="flex w-full flex-col gap-3 rounded-base border-2 border-border bg-main px-[14px] py-3 text-foreground"
                    >
                        <div className="flex flex-col gap-0.5">
                            <p className="font-bold text-base">Impossible de charger le son</p>
                            <p className="font-medium text-sm">
                                Vérifie ta connexion. Sans le son, tu joueras la manche en retard.
                            </p>
                        </div>
                        <Button type="button" variant="neutral" size="sm" onClick={onRetry}>
                            Réessayer
                        </Button>
                    </div>
                ) : (
                    <p role="status" className="text-base text-muted-foreground">
                        {statusMessage({ started, status, slow })}
                    </p>
                )}

                {!started && (
                    <div className="flex w-full flex-col gap-2">
                        <div
                            role="progressbar"
                            aria-label="Joueurs prêts"
                            aria-valuemin={0}
                            aria-valuemax={playerCount}
                            aria-valuenow={readyCount}
                            className="h-4 w-full overflow-hidden rounded-base border-2 border-border bg-background"
                        >
                            <div
                                className="h-full bg-chart-4 transition-[width] duration-300"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {readyCount > 1
                                ? `${readyCount} joueurs prêts sur ${playerCount}`
                                : `${readyCount} joueur prêt sur ${playerCount}`}
                        </p>
                    </div>
                )}
            </div>
        </PageLayout>
    );
};

export default RoundLoadingScreen;
