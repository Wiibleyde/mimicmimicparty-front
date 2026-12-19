import { useMemo } from "react";
import PitchCurve from "@/components/custom/round/pitch-curve";
import { Button } from "@/components/ui/button";
import { useReferencePitch } from "@/hooks/audio/use-reference-pitch";
import type { ReplayCommand } from "@/hooks/lobby/use-lobby-replay";
import { useReplayPlayback } from "@/hooks/replay/use-replay-playback";
import type { SoundLoader } from "@/lib/audio/sound-loader";
import type { ReplayState, ReplayTake } from "@/lib/ws/protocol";

type ReplayPlayerProps = {
    take: ReplayTake;
    state: ReplayState | null;
    nickname: string;
    takeLoader: SoundLoader;
    serverNow: () => number;
    onControl: (command: ReplayCommand) => void;
    onNext: (() => void) | null;
};

const ReplayPlayer = ({
    take,
    state,
    nickname,
    takeLoader,
    serverNow,
    onControl,
    onNext,
}: ReplayPlayerProps) => {
    const { status, playing, positionMs, originalMs, takeMs, durationMs } = useReplayPlayback({
        take,
        state,
        serverNow,
        takeLoader,
    });
    const reference = useReferencePitch(take.soundId, take.soundUrl);
    const voice = useReferencePitch(take.takeUrl, take.takeUrl, takeLoader);
    const track = useMemo(() => {
        const points =
            voice?.pitch.map((midi, index) => ({ timeMs: index * voice.hopMs, midi })) ?? [];
        return { points: () => points };
    }, [voice]);
    const ended = positionMs >= durationMs;

    const toggle = () =>
        onControl({ take, positionMs: ended && !playing ? 0 : positionMs, playing: !playing });

    return (
        <div className="flex w-full flex-col gap-3">
            <p role="status" className="text-center text-sm font-bold text-foreground">
                {status === "error" && "Impossible de charger cette imitation."}
                {status === "loading" && "Chargement…"}
                {status === "loaded" &&
                    (positionMs < originalMs ? "Son original" : `Imitation de ${nickname}`)}
            </p>
            <progress
                aria-label="Avancement du replay"
                className="h-3 w-full appearance-none overflow-hidden rounded-base border-2 border-border bg-secondary-background [&::-moz-progress-bar]:bg-main [&::-webkit-progress-bar]:bg-secondary-background [&::-webkit-progress-value]:bg-main"
                max={durationMs || 1}
                value={positionMs}
            />
            {status === "loaded" && (
                <PitchCurve
                    track={track}
                    reference={reference}
                    durationSeconds={Math.max(originalMs, takeMs) / 1000}
                    live={false}
                    voiceLabel={nickname}
                    description={`Hauteur de la voix de ${nickname}, comparée au son à imiter`}
                />
            )}
            <div className="flex gap-3">
                <Button
                    type="button"
                    className="flex-1"
                    disabled={status !== "loaded"}
                    onClick={toggle}
                >
                    {playing ? "Pause" : "Lecture"}
                </Button>
                {onNext && (
                    <Button type="button" variant="neutral" className="flex-1" onClick={onNext}>
                        Suivant
                    </Button>
                )}
            </div>
        </div>
    );
};

export default ReplayPlayer;
