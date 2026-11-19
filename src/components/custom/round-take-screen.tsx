import { Link } from "@tanstack/react-router";
import PageLayout from "@/components/custom/pagelayout";
import PitchCurve from "@/components/custom/pitch-curve";
import Score, { type ScorePlayer } from "@/components/custom/score";
import TakeScreen from "@/components/custom/take-screen";
import VoiceChat from "@/components/custom/voicechat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ImitationHandlers, useImitationSubmission } from "@/hooks/use-imitation-submission";
import { useReferencePitch } from "@/hooks/use-reference-pitch";
import { useTakeRecording } from "@/hooks/use-take-recording";

const WAVEFORM_BAR_COUNT = 40;

type RoundTakeScreenProps = {
    roomCode: string;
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
    roomCode,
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
    const referencePitch = useReferencePitch(
        showReferencePitch ? (sound?.id ?? null) : null,
        sound?.url ?? null,
    );

    return (
        <PageLayout
            headerButtons={[
                <Badge key="room-code" variant="neutral">
                    Salle {roomCode}
                </Badge>,
                <Badge key="round" variant="neutral">
                    Manche {roundNumber} / {roundTotal}
                </Badge>,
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
            className="w-full flex flex-1 flex-col gap-4 lg:flex-row lg:gap-7"
        >
            <Score chatEnabled={false} players={players} />
            <TakeScreen
                status={status}
                elapsedSeconds={elapsedSeconds}
                maxSeconds={maxSeconds}
                levels={waveform}
                errorMessage={errorMessage}
                starting={starting}
                onStart={onStart}
                onStop={onStop}
                pitchCurve={
                    <PitchCurve
                        track={pitchTrack}
                        reference={referencePitch}
                        durationSeconds={maxSeconds}
                        live={status === "recording" || (status === "done" && capture === null)}
                    />
                }
            />
            <VoiceChat
                enabled={false}
                compact
                description="Chat coupé : tout le monde imite en même temps."
                className="lg:hidden"
            />
        </PageLayout>
    );
};

export default RoundTakeScreen;
