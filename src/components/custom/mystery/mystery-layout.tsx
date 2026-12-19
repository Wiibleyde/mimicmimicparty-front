import RoundLayout from "@/components/custom/round/round-layout";
import RoundStage from "@/components/custom/round/round-stage";
import StageTimer from "@/components/custom/round/stage-timer";
import StageTitle from "@/components/custom/round/stage-title";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";

type MysteryLayoutProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    headline: string;
    secondsLeft: number | null;
    children?: React.ReactNode;
};

const MysteryLayout = ({
    roundNumber,
    roundTotal,
    players,
    headline,
    secondsLeft,
    children,
}: MysteryLayoutProps) => (
    <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
        <RoundStage>
            <StageTitle eyebrow="Son mystère" title={headline} />
            {secondsLeft !== null && <StageTimer seconds={secondsLeft} />}
            {children}
        </RoundStage>
    </RoundLayout>
);

export default MysteryLayout;
