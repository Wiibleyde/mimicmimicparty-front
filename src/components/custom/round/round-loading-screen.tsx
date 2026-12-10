import CenteredPage, { centeredCardClassName } from "@/components/custom/centered-page";
import PageTitle from "@/components/custom/page-title";
import SoundWaveBars from "@/components/custom/sound-wave-bars";
import { Button } from "@/components/ui/button";
import type { SoundPreloadStatus } from "@/hooks/audio/use-sound-preload";

const BAR_HEIGHTS = [6, 20, 9, 9, 8, 14];

type RoundLoadingScreenProps = {
    roundNumber: number;
    roundTotal: number;
    status: SoundPreloadStatus;
    slow: boolean;
    readyCount: number;
    playerCount: number;
    onRetry: () => void;
    /** Téléphone arabe : le joueur charge seul la source de son maillon. */
    solo?: boolean;
};

function statusMessage({
    status,
    slow,
    solo,
}: Pick<RoundLoadingScreenProps, "status" | "slow" | "solo">) {
    if (status === "loaded") {
        return solo ? "Son prêt. C'est ton tour !" : "Son prêt. On attend les autres joueurs…";
    }
    if (slow) {
        return solo
            ? "Le chargement prend plus de temps que prévu. Sans le son à temps, ton tour sera passé."
            : "Le chargement prend plus de temps que prévu. La manche démarrera quand même dans quelques secondes.";
    }
    return "Chargement du son…";
}

const RoundLoadingScreen = ({
    roundNumber,
    roundTotal,
    status,
    slow,
    readyCount,
    playerCount,
    onRetry,
    solo = false,
}: RoundLoadingScreenProps) => {
    const percent = playerCount > 0 ? Math.round((readyCount / playerCount) * 100) : 0;
    const failed = status === "error";

    return (
        <CenteredPage>
            <div className={centeredCardClassName()}>
                <SoundWaveBars heights={BAR_HEIGHTS} barClassName="w-1.5 bg-main" />
                <PageTitle>Préparation de la manche</PageTitle>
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
                                {solo
                                    ? "Vérifie ta connexion. Sans le son à temps, ton tour sera passé."
                                    : "Vérifie ta connexion. Sans le son, tu joueras la manche en retard."}
                            </p>
                        </div>
                        <Button type="button" variant="neutral" size="sm" onClick={onRetry}>
                            Réessayer
                        </Button>
                    </div>
                ) : (
                    <p role="status" className="text-base text-muted-foreground">
                        {statusMessage({ status, slow, solo })}
                    </p>
                )}

                {!solo && (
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
        </CenteredPage>
    );
};

export default RoundLoadingScreen;
