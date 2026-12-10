import { useEffect, useState } from "react";
import LeaveButton from "@/components/custom/leave-button";
import PageLayout from "@/components/custom/page-layout";
import ResultCard from "@/components/custom/scoreboard/result-card";
import Score, { type ScorePlayer } from "@/components/custom/scoreboard/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAudioPeaks } from "@/hooks/audio/use-audio-peaks";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { wheelRule } from "@/lib/wheel/wheel-rules";
import type { TakeScore, WheelRuleId } from "@/lib/ws/protocol";
import FavoriteButton, { type RevealFavorite } from "./favorite-button";

const MAX_SCORE = 100;
const PEAK_COUNT = 34;
const WAITING_FOR_HOST = "En attente de l'hôte pour continuer.";

const VERDICTS = [
    { minScore: 85, label: "Imitation bluffante" },
    { minScore: 70, label: "Belle imitation" },
    { minScore: 50, label: "Pas mal du tout" },
    { minScore: 30, label: "On reconnaît à peine" },
    { minScore: 0, label: "Ça ne ressemble à rien" },
] as const;

type RoundRevealScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    revealedNickname: string;
    revealedIsSelf: boolean;
    score: TakeScore;
    rule: WheelRuleId;
    boostedTotal: number | null;
    soundUrl: string | null;
    takeUrl: string | null;
    nextStep: { label: string; secondsLeft: number } | null;
    hostControls: {
        onNext: () => void;
        onRevealPlayer: (playerId: string) => void;
        previousPlayerId: string | null;
    } | null;
    favorite: RevealFavorite | null;
};

const RoundRevealScreen = ({
    roundNumber,
    roundTotal,
    players,
    revealedNickname,
    revealedIsSelf,
    score,
    rule,
    boostedTotal,
    soundUrl,
    takeUrl,
    nextStep,
    hostControls,
    favorite,
}: RoundRevealScreenProps) => {
    const [advancing, setAdvancing] = useState(false);
    const originalPlayer = useAudioPlayer(soundUrl);
    const takePlayer = useAudioPlayer(takeUrl);

    useEffect(() => {
        if (takeUrl) takePlayer.play();
    }, [takeUrl, takePlayer.play]);

    const originalPeaks = useAudioPeaks(soundUrl, PEAK_COUNT);
    const takePeaks = useAudioPeaks(takeUrl, PEAK_COUNT);
    const total = Math.round(score.total);
    const boost =
        boostedTotal !== null && boostedTotal !== score.total
            ? `${wheelRule(rule).label} : ${Math.round(boostedTotal)} pts`
            : null;
    const criteria = [
        { label: "Mélodie", value: score.pitch, color: "bg-main" },
        { label: "Rythme", value: score.rhythm, color: "bg-chart-3" },
    ].flatMap(({ value, ...criterion }) =>
        value === null ? [] : [{ ...criterion, value: Math.round(value) }],
    );

    return (
        <PageLayout
            headerButtons={[
                <Badge key="round" variant="neutral">
                    Manche {roundNumber} / {roundTotal}
                </Badge>,
                nextStep && (
                    <Badge key="next" className="bg-chart-3">
                        {nextStep.label} dans {nextStep.secondsLeft} s
                    </Badge>
                ),
                !nextStep && !hostControls && (
                    <Badge key="waiting" variant="neutral">
                        {WAITING_FOR_HOST}
                    </Badge>
                ),
                hostControls?.previousPlayerId && (
                    <Button
                        key="previous-button"
                        variant="neutral"
                        size="sm"
                        onClick={() =>
                            hostControls.onRevealPlayer(hostControls.previousPlayerId as string)
                        }
                    >
                        Précédent
                    </Button>
                ),
                hostControls && (
                    <Button
                        key="next-button"
                        size="sm"
                        disabled={advancing}
                        onClick={() => {
                            setAdvancing(true);
                            hostControls.onNext();
                        }}
                    >
                        Suivant
                    </Button>
                ),
                <LeaveButton key="leave" />,
            ]}
            className="w-full flex flex-1 flex-col-reverse gap-4 lg:flex-row lg:gap-7"
        >
            <Score
                chatEnabled={false}
                chatDescription="Coupé pendant le reveal des prises."
                players={players}
                onSelectPlayer={hostControls?.onRevealPlayer}
            />
            <ResultCard
                label={revealedIsSelf ? "Ta prise" : `Prise de ${revealedNickname}`}
                score={total}
                maxScore={MAX_SCORE}
                verdict={VERDICTS.find(({ minScore }) => total >= minScore)?.label ?? ""}
                boost={boost}
                criteria={criteria}
                original={{ peaks: originalPeaks, player: originalPlayer }}
                take={
                    takeUrl
                        ? {
                              peaks: takePeaks,
                              player: takePlayer,
                              label: revealedIsSelf ? "Ta prise" : revealedNickname,
                              replayLabel: revealedIsSelf
                                  ? "Réécouter ta prise"
                                  : "Réécouter la prise",
                          }
                        : null
                }
                action={favorite && <FavoriteButton {...favorite} />}
            />
        </PageLayout>
    );
};

export default RoundRevealScreen;
