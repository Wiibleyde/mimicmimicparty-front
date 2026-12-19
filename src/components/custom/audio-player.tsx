import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/hooks/audio/use-audio-player";
import { formatTime } from "@/lib/format-time";

const AudioPlayer = ({ src, label }: { src: string; label: string }) => {
    const { isPlaying, currentTime, duration, status, toggle } = useAudioPlayer(src);
    const progress = duration > 0 ? Math.min(currentTime / duration, 1) * 100 : 0;

    return (
        <div className="flex w-full items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-2">
            <Button
                type="button"
                size="icon"
                aria-label={`${isPlaying ? "Mettre en pause" : "Écouter"} : ${label}`}
                disabled={status === "error"}
                onClick={toggle}
            >
                {isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
            </Button>
            {status === "error" ? (
                <p role="alert" className="text-sm font-bold text-foreground">
                    Lecture impossible.
                </p>
            ) : (
                <>
                    <div
                        className="h-3 min-w-0 flex-1 overflow-hidden rounded-full border-2 border-border bg-background"
                        aria-hidden
                    >
                        <div className="h-full bg-main" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="w-12 shrink-0 font-mono text-xs font-bold text-muted-foreground">
                        {formatTime(currentTime > 0 ? currentTime : duration)}
                    </span>
                </>
            )}
        </div>
    );
};

export default AudioPlayer;
