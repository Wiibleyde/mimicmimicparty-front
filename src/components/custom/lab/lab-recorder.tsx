import { useEffect } from "react";
import TakeScreen from "@/components/custom/round/take-screen";
import { useTakeRecording } from "@/hooks/take/use-take-recording";
import type { MicCapture } from "@/lib/mic/mic-capture";

const WAVEFORM_BAR_COUNT = 40;

type LabRecorderProps = {
    maxSeconds: number;
    onCapture: (capture: MicCapture) => void;
};

const LabRecorder = ({ maxSeconds, onCapture }: LabRecorderProps) => {
    const {
        status,
        countdown,
        elapsedSeconds,
        capture,
        waveform,
        errorMessage,
        starting,
        onStart,
        onStop,
    } = useTakeRecording(maxSeconds, WAVEFORM_BAR_COUNT);
    const pcm = capture?.pcm ?? null;

    useEffect(() => {
        if (pcm) onCapture(pcm);
    }, [pcm, onCapture]);

    return (
        <TakeScreen
            status={status}
            countdown={countdown}
            elapsedSeconds={elapsedSeconds}
            maxSeconds={maxSeconds}
            levels={waveform}
            errorMessage={errorMessage}
            starting={starting}
            onStart={onStart}
            onStop={onStop}
        />
    );
};

export default LabRecorder;
