import RoundLayout from "@/components/custom/round/round-layout";
import RoundStage from "@/components/custom/round/round-stage";
import StageTimer from "@/components/custom/round/stage-timer";
import StageTitle from "@/components/custom/round/stage-title";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { ChainStep } from "@/lib/telephone/chain-steps";
import ChainLinkList from "./chain-link-list";

type ChainWaitingScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    headline: string;
    hint: string | null;
    secondsLeft: number | null;
    steps: ChainStep[];
};

const ChainWaitingScreen = ({
    roundNumber,
    roundTotal,
    players,
    headline,
    hint,
    secondsLeft,
    steps,
}: ChainWaitingScreenProps) => (
    <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
        <RoundStage>
            <StageTitle eyebrow="Téléphone sans fil" title={headline}>
                {hint}
            </StageTitle>
            {secondsLeft !== null && <StageTimer seconds={secondsLeft} />}
            <div className="w-full max-w-md">
                <ChainLinkList steps={steps} />
            </div>
        </RoundStage>
    </RoundLayout>
);

export default ChainWaitingScreen;
