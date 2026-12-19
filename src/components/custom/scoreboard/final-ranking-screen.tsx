import { Link } from "@tanstack/react-router";
import { useId } from "react";
import CopyButton from "@/components/custom/copy-button";
import FormErrorBanner from "@/components/custom/form-error-banner";
import PageLayout from "@/components/custom/page-layout";
import FinalRankingOthers from "@/components/custom/scoreboard/final-ranking-others";
import FinalRankingPodium, {
    PODIUM_ORDERS,
} from "@/components/custom/scoreboard/final-ranking-podium";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    type FinalRankingPlayer,
    recapText,
    titleRevealOrder,
    winnerTitle,
} from "@/lib/lobby/final-ranking";

type FinalRankingScreenProps = {
    players: FinalRankingPlayer[];
    isHost: boolean;
    replaying: boolean;
    error: string | null;
    onPlayAgain: () => void;
    favoriteSummary?: string | null;
    bestTakes?: React.ReactNode;
};

const FinalRankingScreen = ({
    players,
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
    const hostOnlyHintId = useId();

    return (
        <PageLayout
            headerButtons={[
                <Badge key="finished" variant="neutral">
                    <span className="lg:hidden">Terminé</span>
                    <span className="max-lg:hidden">Partie terminée</span>
                </Badge>,
                <Button
                    key="leave"
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to="/" />}
                >
                    Quitter
                </Button>,
            ]}
            className="flex w-full flex-1 flex-col gap-5 lg:flex-row lg:gap-7"
        >
            <Card className="w-full flex-1 bg-white max-lg:border-0 max-lg:bg-transparent max-lg:py-0 max-lg:shadow-none">
                <CardContent className="flex h-full flex-col items-center gap-5 max-lg:px-0 lg:gap-6">
                    <h1 className="text-center break-words font-grotesque text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] text-foreground lg:text-6xl">
                        {winnerTitle(players)}
                    </h1>
                    {favoriteSummary && (
                        <p className="text-center text-lg font-bold text-muted-foreground">
                            {favoriteSummary}
                        </p>
                    )}
                    {podium.length > 0 && (
                        <FinalRankingPodium players={podium} revealOrder={revealOrder} />
                    )}
                    {others.length > 0 && (
                        <FinalRankingOthers players={others} revealOrder={revealOrder} />
                    )}
                    {players.length > 0 && (
                        <CopyButton value={recapText(players)} label="Copier le récap" />
                    )}
                </CardContent>
            </Card>
            <div className="flex w-full shrink-0 flex-col justify-end gap-3 lg:w-85">
                {bestTakes}
                {error && <FormErrorBanner title="Impossible de rejouer" description={error} />}
                {!isHost && (
                    <p id={hostOnlyHintId} className="text-sm text-muted-foreground">
                        Seul l'hôte peut relancer une partie.
                    </p>
                )}
                <div className="flex flex-row-reverse gap-3 lg:flex-col">
                    <Button
                        type="button"
                        size="lg"
                        className="flex-1 text-base lg:w-full"
                        disabled={!isHost || replaying}
                        aria-describedby={isHost ? undefined : hostOnlyHintId}
                        onClick={onPlayAgain}
                    >
                        {replaying ? "Retour au lobby…" : "Rejouer"}
                    </Button>
                    <Button
                        type="button"
                        variant="neutral"
                        size="lg"
                        className="flex-1 text-base lg:w-full"
                        disabled={!isHost || replaying}
                        aria-describedby={isHost ? undefined : hostOnlyHintId}
                        onClick={onPlayAgain}
                    >
                        Retour au lobby
                    </Button>
                </div>
            </div>
        </PageLayout>
    );
};

export default FinalRankingScreen;
