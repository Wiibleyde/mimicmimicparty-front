import { useEffect, useState } from "react";
import ResultCard from "@/components/custom/scoreboard/result-card";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { useAudioPeaks } from "@/hooks/audio/use-audio-peaks";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { createAudioLoader } from "@/lib/audio/sound-loader";
import { ruleBoost } from "@/lib/wheel/rule-boost";
import type { TakeScore, WheelRuleId } from "@/lib/ws/protocol";
import FavoriteButton, { type RevealFavorite } from "./favorite-button";
import RevealControls, { type RevealHostControls } from "./reveal-controls";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";

const PEAK_COUNT = 34;

type RoundRevealScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    revealedNickname: string;
    revealedIsSelf: boolean;
    score: TakeScore;
    rule: WheelRuleId | null;
    boostedTotal: number | null;
    soundId: string | null;
    soundUrl: string | null;
    takeUrl: string | null;
    nextStep: { label: string; secondsLeft: number } | null;
    isLastReveal: boolean;
    isFirstReveal: boolean;
    hostControls: RevealHostControls | null;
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
    soundId,
    soundUrl,
    takeUrl,
    nextStep,
    isLastReveal,
    isFirstReveal,
    hostControls,
    favorite,
}: RoundRevealScreenProps) => {
    const originalPlayer = useAudioPlayer(soundUrl);
    const takePlayer = useAudioPlayer(takeUrl);

    useEffect(() => {
        if (takeUrl && isFirstReveal) takePlayer.play();
    }, [takeUrl, isFirstReveal, takePlayer.play]);

    const [takeLoader] = useState(createAudioLoader);
    const originalPeaks = useAudioPeaks(soundUrl, PEAK_COUNT, { soundId });
    const takePeaks = useAudioPeaks(takeUrl, PEAK_COUNT, { loader: takeLoader });
    const criteria = [
        { label: "Mélodie", value: score.pitch, color: "bg-main" },
        { label: "Rythme", value: score.rhythm, color: "bg-chart-3" },
    ].flatMap(({ value, ...criterion }) =>
        value === null ? [] : [{ ...criterion, value: Math.round(value) }],
    );

    return (
        <RoundLayout
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={players}
            nextStep={nextStep}
            waitingForHost={!nextStep && !hostControls}
            onSelectPlayer={hostControls?.onRevealPlayer}
        >
            <RoundStage className="@container">
                <ResultCard
                    label={revealedIsSelf ? "Ta prise" : `La prise de ${revealedNickname}`}
                    score={Math.round(score.total)}
                    boost={ruleBoost(rule, score.total, boostedTotal)}
                    criteria={criteria}
                    original={{ peaks: originalPeaks, player: originalPlayer }}
                    take={
                        takeUrl
                            ? {
                                  peaks: takePeaks,
                                  player: takePlayer,
                                  label: revealedIsSelf ? "Ta prise" : revealedNickname,
                              }
                            : null
                    }
                    action={favorite && <FavoriteButton {...favorite} />}
                />
                {hostControls && <RevealControls controls={hostControls} isLast={isLastReveal} />}
            </RoundStage>
        </RoundLayout>
    );
};

export default RoundRevealScreen;
