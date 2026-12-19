import FavoriteButton, { type RevealFavorite } from "@/components/custom/round/favorite-button";
import NextStepButton from "@/components/custom/round/next-step-button";
import RoundLayout from "@/components/custom/round/round-layout";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Card, CardContent } from "@/components/ui/card";
import { useAudioSequence } from "@/hooks/audio/use-audio-sequence";
import type { ChainStep } from "@/lib/telephone/chain-steps";
import { wheelRule } from "@/lib/wheel/wheel-rules";
import type { ChainLink, TakeScore, WheelRuleId } from "@/lib/ws/protocol";
import ChainLinkList from "./chain-link-list";
import DriftCurveChart from "./drift-curve-chart";

const MAX_SCORE = 100;

type ChainRevealScreenProps = {
    roomCode: string;
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    revealedNickname: string;
    revealedIsSelf: boolean;
    sourceLabel: string;
    score: TakeScore;
    rule: WheelRuleId;
    boostedTotal: number | null;
    links: ChainLink[];
    revealOrder: readonly string[];
    steps: ChainStep[];
    autoplayUrls: string[];
    nextStep: { label: string; secondsLeft: number } | null;
    hostControls: { onNext: () => void; advancing: boolean } | null;
    favorite: RevealFavorite | null;
};

const ChainRevealScreen = ({
    roomCode,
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
    nextStep,
    hostControls,
    favorite,
}: ChainRevealScreenProps) => {
    const { playingUrl, playOnly } = useAudioSequence(autoplayUrls);
    const total = Math.round(score.total);

    return (
        <RoundLayout
            roomCode={roomCode}
            roundLabel={`Manche ${roundNumber} / ${roundTotal}`}
            nextStep={nextStep}
            waitingForHost={!nextStep && !hostControls}
            players={players}
            chatDescription="Coupé pendant le reveal des prises."
        >
            <div className="relative flex w-full flex-1 lg:w-2/3 lg:flex-none">
                {hostControls && (
                    <NextStepButton
                        advancing={hostControls.advancing}
                        onNext={hostControls.onNext}
                    />
                )}
                <Card className="w-full bg-white lg:shadow-none!">
                    <CardContent className="flex h-full w-full flex-col items-center gap-4 px-4 lg:px-6">
                        <p className="font-mono text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                            {revealedIsSelf ? "Ta prise" : `Prise de ${revealedNickname}`}
                        </p>
                        <p className="flex items-baseline gap-1.5 font-grotesque text-foreground">
                            <span className="text-7xl leading-none font-extrabold">{total}</span>
                            <span className="text-xl font-medium">/{MAX_SCORE}</span>
                        </p>
                        <p className="text-center text-sm text-muted-foreground">
                            Jugée sur {sourceLabel}
                            {boostedTotal !== null &&
                                boostedTotal !== score.total &&
                                ` · ${wheelRule(rule).label} : ${Math.round(boostedTotal)} pts`}
                        </p>
                        <DriftCurveChart links={links} revealOrder={revealOrder} />
                        <ChainLinkList
                            steps={steps}
                            revealOrder={revealOrder}
                            playingUrl={playingUrl}
                            onReplay={playOnly}
                        />
                        {favorite && <FavoriteButton {...favorite} />}
                    </CardContent>
                </Card>
            </div>
        </RoundLayout>
    );
};

export default ChainRevealScreen;
