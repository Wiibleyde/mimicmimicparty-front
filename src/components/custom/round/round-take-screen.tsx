import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { useReferencePitch } from "@/hooks/audio/use-reference-pitch";
import { useReferenceTimeline } from "@/hooks/audio/use-reference-timeline";
import { useCountdown } from "@/hooks/realtime/use-countdown";
import {
    type ImitationHandlers,
    useImitationSubmission,
} from "@/hooks/take/use-imitation-submission";
import { useTakeRecording } from "@/hooks/take/use-take-recording";
import { TAKE_COUNTDOWN_SECONDS } from "@/lib/take/take-countdown";
import PitchCurve from "./pitch-curve";
import RoundLayout from "./round-layout";
import TakeScreen from "./take-screen";

const WAVEFORM_BAR_COUNT = 40;

type RoundTakeScreenProps = {
    roundNumber: number;
    roundTotal: number;
    maxSeconds: number;
    deadline: number | null;
    serverNow: () => number;
    players: ScorePlayer[];
    sound: { id: string; url: string } | null;
    showReferencePitch: boolean;
    onImitation: ImitationHandlers;
};

const RoundTakeScreen = ({
    roundNumber,
    roundTotal,
    maxSeconds,
    deadline,
    serverNow,
    players,
    sound,
    showReferencePitch,
    onImitation,
}: RoundTakeScreenProps) => {
    const {
        status,
        countdown,
        elapsedSeconds,
        capture,
        pitchTrack,
        waveform,
        errorMessage,
        starting,
        onStart,
        onStop,
    } = useTakeRecording(maxSeconds, WAVEFORM_BAR_COUNT, deadline, serverNow);
    useImitationSubmission(capture, onImitation);
    // Le décompte mange les dernières secondes : passé ce délai, la prise n'aurait plus le temps de partir.
    const secondsToStart = useCountdown(
        deadline === null ? null : deadline - TAKE_COUNTDOWN_SECONDS * 1000,
        serverNow,
    );
    const referenceSoundId = showReferencePitch ? (sound?.id ?? null) : null;
    const referencePitch = useReferencePitch(referenceSoundId, sound?.url ?? null);
    const referenceTimeline = useReferenceTimeline(
        referenceSoundId,
        sound?.url ?? null,
        referencePitch,
        maxSeconds,
        WAVEFORM_BAR_COUNT,
    );

    return (
        <RoundLayout roundNumber={roundNumber} roundTotal={roundTotal} players={players}>
            <TakeScreen
                status={status}
                countdown={countdown}
                elapsedSeconds={elapsedSeconds}
                maxSeconds={maxSeconds}
                secondsToStart={status === "idle" ? secondsToStart : null}
                levels={waveform}
                errorMessage={errorMessage}
                starting={starting}
                onStart={onStart}
                onStop={onStop}
                referenceTimeline={referenceTimeline}
                pitchCurve={
                    <PitchCurve
                        track={pitchTrack}
                        reference={referencePitch}
                        durationSeconds={maxSeconds}
                        live={status === "recording" || (status === "done" && capture === null)}
                    />
                }
            />
        </RoundLayout>
    );
};

export default RoundTakeScreen;
