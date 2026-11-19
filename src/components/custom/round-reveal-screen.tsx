import { Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import ResultCard from "@/components/custom/result-card";
import Score, { type ScorePlayer } from "@/components/custom/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAudioPeaks } from "@/hooks/use-audio-peaks";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import type { TakeScore } from "@/lib/ws/protocol";

const MAX_SCORE = 100;
const PEAK_COUNT = 34;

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
    soundUrl: string | null;
    takeUrl: string | null;
    nextStep: { label: string; secondsLeft: number } | null;
};

const RoundRevealScreen = ({
    roundNumber,
    roundTotal,
    players,
    revealedNickname,
    revealedIsSelf,
    score,
    soundUrl,
    takeUrl,
    nextStep,
}: RoundRevealScreenProps) => {
    const originalPlayer = useAudioPlayer(soundUrl);
    const takePlayer = useAudioPlayer(takeUrl);
    const originalPeaks = useAudioPeaks(soundUrl, PEAK_COUNT);
    const takePeaks = useAudioPeaks(takeUrl, PEAK_COUNT);
    const total = Math.round(score.total);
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
            className="w-full flex flex-1 flex-col-reverse gap-4 lg:flex-row lg:gap-7"
        >
            <Score
                chatEnabled={false}
                chatDescription="Coupé pendant le reveal des prises."
                players={players}
            />
            <ResultCard
                label={revealedIsSelf ? "Ta prise" : `Prise de ${revealedNickname}`}
                score={total}
                maxScore={MAX_SCORE}
                verdict={VERDICTS.find(({ minScore }) => total >= minScore)?.label ?? ""}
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
            />
        </PageLayout>
    );
};

export default RoundRevealScreen;
