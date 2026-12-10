import { Mic, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TakeStatus } from "@/hooks/take/use-take-timer";
import { formatTime } from "@/lib/format-time";
import { type ReferenceTimeline, takeProgress } from "@/lib/take/reference-timeline";
import { cn } from "@/lib/utils";
import SoundPositionCard from "./sound-position-card";
import Waveform, { MAX_BAR_HEIGHT } from "./waveform";

const MIN_BAR_HEIGHT = 6;

interface TakeScreenProps {
    status: TakeStatus;
    countdown?: number | null;
    elapsedSeconds: number;
    maxSeconds: number;
    levels: number[];
    echoFrom?: string;
    errorMessage?: string | null;
    starting?: boolean;
    onStart: () => void;
    onStop: () => void;
    pitchCurve?: React.ReactNode;
    referenceTimeline?: ReferenceTimeline | null;
}

const TIME_UP_LABEL = "Temps écoulé";
const RECORDING_ANNOUNCEMENT = "Enregistrement en cours";

const BUTTON_LABELS: Record<TakeStatus, string> = {
    idle: "Commencer la prise",
    countdown: "Annuler le compte à rebours",
    recording: "Arrêter la prise",
    done: "Prise terminée",
};

const TakeScreen = ({
    status,
    countdown = null,
    elapsedSeconds,
    maxSeconds,
    levels,
    echoFrom,
    errorMessage,
    starting = false,
    onStart,
    onStop,
    pitchCurve,
    referenceTimeline = null,
}: TakeScreenProps) => {
    const progress = takeProgress(elapsedSeconds, maxSeconds);
    const missed = status === "done" && elapsedSeconds === 0;
    const buttonLabel = missed ? TIME_UP_LABEL : BUTTON_LABELS[status];
    const announcements: Record<TakeStatus, React.ReactNode> = {
        idle: "",
        countdown,
        recording: RECORDING_ANNOUNCEMENT,
        done: buttonLabel,
    };
    const scaleBars = (heights: number[]) =>
        heights.map((height) => Math.max(MIN_BAR_HEIGHT, height * MAX_BAR_HEIGHT));
    const bars = scaleBars(levels);

    return (
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 lg:gap-4.5 lg:px-10">
                {echoFrom && (
                    <Badge className="rotate-2 gap-3 bg-chart-2 px-3.5 py-2 text-base font-bold [&>svg]:size-5.5">
                        <Radio aria-hidden />
                        {echoFrom} t'a refilé un écho
                    </Badge>
                )}
                <p className="font-grotesque text-[80px] leading-none font-extrabold tracking-[-0.02em] text-foreground">
                    {formatTime(elapsedSeconds)}
                </p>
                <div className="relative size-45 lg:size-55">
                    <span
                        className="absolute inset-0 rounded-full border-3 border-dashed border-main"
                        aria-hidden
                    />
                    <button
                        type="button"
                        aria-label={buttonLabel}
                        disabled={status === "done" || starting}
                        onClick={status === "idle" ? onStart : onStop}
                        className={cn(
                            "absolute inset-[11.4%] flex cursor-pointer items-center justify-center rounded-full border-2 border-border bg-main shadow-shadow",
                            "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                            "disabled:cursor-not-allowed disabled:opacity-50",
                        )}
                    >
                        {status === "countdown" && (
                            <span
                                className="font-grotesque text-[96px] leading-none font-extrabold text-main-foreground"
                                aria-hidden
                            >
                                {countdown}
                            </span>
                        )}
                        {status === "recording" && (
                            <span className="size-13 rounded-lg border-3 border-border bg-secondary-background" />
                        )}
                        {(status === "idle" || status === "done") && (
                            <Mic className="size-14 text-main-foreground" aria-hidden />
                        )}
                    </button>
                </div>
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
                        progress={progress}
                        playedClassName="bg-chart-4"
                        className="h-14 max-w-130 lg:h-14"
                    />
                )}
                {pitchCurve}
                <div
                    role="progressbar"
                    aria-label="Progression de la prise"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                    className="h-4 w-full max-w-130 overflow-hidden rounded-base border-2 border-border bg-secondary-background"
                >
                    <div className="h-full bg-main" style={{ width: `${progress * 100}%` }} />
                </div>
                <p role="status" className="sr-only">
                    {announcements[status]}
                </p>
                <p className="text-center text-base font-bold text-muted-foreground">
                    {errorMessage ??
                        (starting
                            ? "Demande d'accès au micro…"
                            : `Une seule prise. Elle s'arrête toute seule à ${maxSeconds} s.`)}
                </p>
            </CardContent>
        </Card>
    );
};

export default TakeScreen;
