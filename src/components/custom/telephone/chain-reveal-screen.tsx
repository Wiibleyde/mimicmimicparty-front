import FavoriteButton, { type RevealFavorite } from "@/components/custom/round/favorite-button";
import RevealControls, { type RevealHostControls } from "@/components/custom/round/reveal-controls";
import RoundLayout from "@/components/custom/round/round-layout";
import RoundStage from "@/components/custom/round/round-stage";
import StageTitle from "@/components/custom/round/stage-title";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { useAudioSequence } from "@/hooks/audio/use-audio-sequence";
import type { ChainStep } from "@/lib/telephone/chain-steps";
import { ruleBoost } from "@/lib/wheel/rule-boost";
import type { ChainLink, TakeScore, WheelRuleId } from "@/lib/ws/protocol";
import ChainLinkList from "./chain-link-list";
import DriftCurveChart from "./drift-curve-chart";

const MAX_SCORE = 100;

type ChainRevealScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    revealedNickname: string;
    revealedIsSelf: boolean;
    sourceLabel: string;
    score: TakeScore;
    rule: WheelRuleId | null;
    boostedTotal: number | null;
    links: ChainLink[];
    revealOrder: readonly string[];
    steps: ChainStep[];
    autoplayUrls: string[];
    isLastReveal: boolean;
    nextStep: { label: string; secondsLeft: number } | null;
    hostControls: RevealHostControls | null;
    favorite: RevealFavorite | null;
};

const ChainRevealScreen = ({
    roundNumber,
    roundTotal,
    players,
    revealedNickname,
    revealedIsSelf,
    sourceLabel,
    score,
    rule,
    boostedTotal,
    links,
    revealOrder,
    steps,
    autoplayUrls,
    isLastReveal,
    nextStep,
    hostControls,
    favorite,
}: ChainRevealScreenProps) => {
    const { playingUrl, playOnly } = useAudioSequence(autoplayUrls);
    const boost = ruleBoost(rule, score.total, boostedTotal);

    return (
        <RoundLayout
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            nextStep={nextStep}
            waitingForHost={!nextStep && !hostControls}
            players={players}
        >
            <RoundStage>
                <StageTitle
                    eyebrow={revealedIsSelf ? "Ta prise" : `La prise de ${revealedNickname}`}
                    title={
                        <>
                            {Math.round(score.total)}
                            <span className="text-xl font-medium">/{MAX_SCORE}</span>
                        </>
                    }
                >
                    Par rapport à ce qu'il fallait imiter : {sourceLabel}
                    {boost && ` · ${boost}`}
                </StageTitle>
                <div className="flex w-full flex-col items-center gap-5 xl:flex-row xl:items-start xl:justify-center">
                    <div className="w-full max-w-md">
                        <DriftCurveChart links={links} revealOrder={revealOrder} />
                    </div>
                    <div className="w-full max-w-md">
                        <ChainLinkList
                            steps={steps}
                            revealOrder={revealOrder}
                            playingUrl={playingUrl}
                            onReplay={playOnly}
                        />
                    </div>
                </div>
                {favorite && <FavoriteButton {...favorite} />}
                {hostControls && <RevealControls controls={hostControls} isLast={isLastReveal} />}
            </RoundStage>
        </RoundLayout>
    );
};

export default ChainRevealScreen;
