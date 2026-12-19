import { Children } from "react";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import SectionTitle from "@/components/custom/section-title";
import { Button } from "@/components/ui/button";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";
import RoundStandings from "./round-standings";
import StageTitle from "./stage-title";

type RoundIntermissionScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    secondsLeft: number | null;
    message?: string;
    title?: string | null;
    hostControls?: { onNext: () => void; advancing: boolean } | null;
    highlight?: string | null;
    children?: React.ReactNode;
};

const RoundIntermissionScreen = ({
    roundNumber,
    roundTotal,
    players,
    secondsLeft,
    message,
    title,
    hostControls = null,
    highlight,
    children,
}: RoundIntermissionScreenProps) => {
    const next = roundNumber < roundTotal ? "Manche suivante" : "Fin de la partie";

    return (
        <RoundLayout
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={players}
            nextStep={!message && secondsLeft !== null ? { label: next, secondsLeft } : null}
            waitingForHost={secondsLeft === null && !hostControls}
            hideScores
        >
            <RoundStage>
                <StageTitle
                    title={
                        message
                            ? "Manche passée"
                            : (title ?? `Classement après la manche ${roundNumber}`)
                    }
                >
                    {message ?? highlight}
                </StageTitle>
                <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row lg:items-start lg:gap-10">
                    {children}
                    <div className="flex w-full max-w-lg flex-col gap-3">
                        {Children.toArray(children).length > 0 && (
                            <SectionTitle>Classement</SectionTitle>
                        )}
                        <RoundStandings players={players} />
                    </div>
                </div>
                {hostControls && (
                    <Button
                        size="lg"
                        disabled={hostControls.advancing}
                        onClick={hostControls.onNext}
                    >
                        {next}
                    </Button>
                )}
            </RoundStage>
        </RoundLayout>
    );
};

export default RoundIntermissionScreen;
