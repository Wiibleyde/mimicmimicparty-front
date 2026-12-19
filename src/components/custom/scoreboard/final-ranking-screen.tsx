import { RotateCcw } from "lucide-react";
import CopyButton from "@/components/custom/copy-button";
import FormErrorBanner from "@/components/custom/form-error-banner";
import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import RoundStage from "@/components/custom/round/round-stage";
import StageTitle from "@/components/custom/round/stage-title";
import FinalRankingOthers from "@/components/custom/scoreboard/final-ranking-others";
import FinalRankingPodium, {
    PODIUM_ORDERS,
} from "@/components/custom/scoreboard/final-ranking-podium";
import { Button } from "@/components/ui/button";
import {
    type FinalRankingPlayer,
    recapText,
    titleRevealOrder,
    winnerTitle,
} from "@/lib/lobby/final-ranking";

type FinalRankingScreenProps = {
    players: FinalRankingPlayer[];
    hostName: string;
    isHost: boolean;
    replaying: boolean;
    error: string | null;
    onPlayAgain: () => void;
    favoriteSummary?: string | null;
    bestTakes?: React.ReactNode;
};

const FinalRankingScreen = ({
    players,
    hostName,
    isHost,
    replaying,
    error,
    onPlayAgain,
    favoriteSummary,
    bestTakes,
}: FinalRankingScreenProps) => {
    const podium = players.slice(0, PODIUM_ORDERS.length);
    const others = players.slice(PODIUM_ORDERS.length);
    const revealOrder = titleRevealOrder(players);

    return (
        <PageLayout
            headerButtons={[<LeaveButton key="leave" />]}
            className="flex w-full max-w-4xl flex-1 flex-col gap-5"
        >
            <RoundStage>
                <StageTitle eyebrow="Partie terminée" title={winnerTitle(players)}>
                    {favoriteSummary}
                </StageTitle>
                {podium.length > 0 && (
                    <FinalRankingPodium players={podium} revealOrder={revealOrder} />
                )}
                {others.length > 0 && (
                    <FinalRankingOthers players={others} revealOrder={revealOrder} />
                )}
                {error && <FormErrorBanner title="Impossible de rejouer" description={error} />}
                <div className="flex w-full flex-wrap items-center justify-center gap-3">
                    {isHost ? (
                        <Button size="lg" disabled={replaying} onClick={onPlayAgain}>
                            <RotateCcw aria-hidden />
                            {replaying ? "Retour au lobby…" : "Rejouer"}
                        </Button>
                    ) : (
                        <p className="w-full text-center font-bold text-foreground">
                            {hostName} peut relancer une partie.
                        </p>
                    )}
                    {players.length > 0 && (
                        <CopyButton value={recapText(players)} label="Copier le récap" />
                    )}
                </div>
            </RoundStage>
            {bestTakes}
        </PageLayout>
    );
};

export default FinalRankingScreen;
