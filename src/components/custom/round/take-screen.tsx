import { Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type ReferenceTimeline, takeProgress } from "@/lib/take/reference-timeline";
import { takeHint, takeTitle } from "@/lib/take/take-copy";
import type { TakeStatus } from "@/lib/take/take-status";
import RoundStage from "./round-stage";
import SoundPositionCard from "./sound-position-card";
import StageTitle from "./stage-title";
import TakeButton from "./take-button";
import Waveform, { MAX_BAR_HEIGHT } from "./waveform";

const MIN_BAR_HEIGHT = 6;

interface TakeScreenProps {
    status: TakeStatus;
    countdown?: number | null;
    elapsedSeconds: number;
    maxSeconds: number;
    secondsToStart?: number | null;
    levels: number[];
    echoFrom?: string;
    errorMessage?: string | null;
    starting?: boolean;
    onStart: () => void;
    onStop: () => void;
    pitchCurve?: React.ReactNode;
    referenceTimeline?: ReferenceTimeline | null;
}

const scaleBars = (heights: number[]) =>
    heights.map((height) => Math.max(MIN_BAR_HEIGHT, height * MAX_BAR_HEIGHT));

const TakeScreen = ({
    status,
    countdown = null,
    elapsedSeconds,
    maxSeconds,
    secondsToStart = null,
    levels,
    echoFrom,
    errorMessage,
    starting = false,
    onStart,
    onStop,
    pitchCurve,
    referenceTimeline = null,
}: TakeScreenProps) => {
    const missed = status === "done" && elapsedSeconds === 0;
    const bars = scaleBars(levels);

    return (
        <RoundStage>
            {echoFrom && (
                <Badge className="rotate-2 gap-3 bg-chart-2 px-3.5 py-2 text-base font-bold [&>svg]:size-5.5">
                    <Radio aria-hidden />
                    {echoFrom} t'a refilé un écho
                </Badge>
            )}
            <StageTitle title={takeTitle(status, missed)}>
                {takeHint({
                    status,
                    missed,
                    starting,
                    maxSeconds,
                    secondsToStart,
                    errorMessage,
                })}
            </StageTitle>
            <div className="flex w-full flex-col items-center justify-center gap-6 xl:flex-row xl:gap-10">
                <TakeButton
                    status={status}
                    countdown={countdown}
                    missed={missed}
                    disabled={
                        status === "done" || starting || (status === "idle" && secondsToStart === 0)
                    }
                    onClick={status === "idle" ? onStart : onStop}
                />
                <div className="flex w-full max-w-130 flex-col items-center gap-3">
                    {referenceTimeline ? (
                        <SoundPositionCard
                            referenceBars={scaleBars(referenceTimeline.peaks)}
                            onsets={referenceTimeline.onsets}
                            voiceBars={bars}
                            slots={referenceTimeline.slotCount}
                            elapsedSeconds={elapsedSeconds}
                            maxSeconds={maxSeconds}
                        />
                    ) : (
                        <Waveform
                            bars={bars}
                            progress={takeProgress(elapsedSeconds, maxSeconds)}
                            playedClassName="bg-chart-1"
                            className="h-14 lg:h-14"
                        />
                    )}
                    {pitchCurve}
                </div>
            </div>
        </RoundStage>
    );
};

export default TakeScreen;
