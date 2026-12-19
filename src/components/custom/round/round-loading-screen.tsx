import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Button } from "@/components/ui/button";
import type { SoundPreloadStatus } from "@/hooks/audio/use-sound-preload";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";
import StageTitle from "./stage-title";

type RoundLoadingScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    status: SoundPreloadStatus;
    slow: boolean;
    readyCount: number;
    playerCount: number;
    onRetry: () => void;
    /** Téléphone sans fil et Son mystère : le joueur charge seul le son de son tour. */
    solo?: boolean;
};

function statusMessage({
    status,
    slow,
    solo,
    readyCount,
    playerCount,
}: Pick<RoundLoadingScreenProps, "status" | "slow" | "solo" | "readyCount" | "playerCount">) {
    if (status === "loaded") {
        return solo
            ? "C'est ton tour : écoute bien, tu n'entendras le son qu'une fois."
            : `Tu n'entendras le son qu'une fois. ${readyCount} / ${playerCount} joueurs sont prêts.`;
    }
    if (slow) {
        return solo
            ? "Le son met du temps à charger. S'il n'arrive pas, ton tour sera passé."
            : "Le son met du temps à charger. La manche démarrera quand même dans quelques secondes.";
    }
    return "Chargement du son…";
}

const RoundLoadingScreen = ({
    roundNumber,
    roundTotal,
    players,
    status,
    slow,
    readyCount,
    playerCount,
    onRetry,
    solo = false,
}: RoundLoadingScreenProps) => (
    <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
        <RoundStage>
            <img
                src={status === "error" ? "/blob/lost.svg" : "/blob/ready.svg"}
                alt=""
                className="size-32 select-none lg:size-40"
                draggable={false}
            />
            {status === "error" ? (
                <div role="alert" className="flex flex-col items-center gap-4">
                    <StageTitle title="Le son n'a pas chargé">
                        {solo
                            ? "Vérifie ta connexion. Sans le son, ton tour sera passé."
                            : "Vérifie ta connexion. Sans le son, tu ne joueras pas cette manche."}
                    </StageTitle>
                    <Button type="button" onClick={onRetry}>
                        Réessayer
                    </Button>
                </div>
            ) : (
                <StageTitle title="Tends l'oreille…">
                    {statusMessage({ status, slow, solo, readyCount, playerCount })}
                </StageTitle>
            )}
        </RoundStage>
    </RoundLayout>
);

export default RoundLoadingScreen;
