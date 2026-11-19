import type { AudioPlayer } from "@/hooks/audio/use-audio-player";
import { formatTime } from "@/lib/format-time";
import { hasPlaybackStarted, playedBarCount } from "@/lib/scoreboard/playback-progress";
import { cn } from "@/lib/utils";

const MIN_BAR_RATIO = 0.1;

export interface ResultTrack {
    peaks: number[];
    player: AudioPlayer;
}

export interface TakeTrack extends ResultTrack {
    label: string;
    replayLabel: string;
}

interface ComparisonRowProps {
    label: string;
    track: ResultTrack;
    color: string;
}

const ComparisonRow = ({ label, track, color }: ComparisonRowProps) => {
    const { peaks, player } = track;
    const started = hasPlaybackStarted(player);
    const played = playedBarCount(player, peaks.length);

    return (
        <div className="flex flex-col gap-1 @min-[520px]/detail:flex-row @min-[520px]/detail:items-center @min-[520px]/detail:gap-3">
            <span className="text-sm font-medium text-foreground @min-[520px]/detail:w-35 @min-[520px]/detail:shrink-0">
                {label}
            </span>
            <div className="flex min-w-0 items-center gap-3 @min-[520px]/detail:contents">
                <div
                    className="flex h-9.25 min-w-0 flex-1 items-center justify-between @min-[520px]/detail:flex-none @min-[520px]/detail:justify-start @min-[520px]/detail:gap-1"
                    aria-hidden="true"
                >
                    {peaks.map((peak, i) => (
                        <span
                            // biome-ignore lint/suspicious/noArrayIndexKey: barres décoratives statiques
                            key={i}
                            className={cn(
                                "w-1.25 min-w-0 shrink rounded-[3px] @min-[520px]/detail:shrink-0",
                                color,
                                i >= played && "opacity-35",
                            )}
                            style={{ height: `${Math.max(peak, MIN_BAR_RATIO) * 100}%` }}
                        />
                    ))}
                </div>
                <span className="w-12 shrink-0 font-mono text-xs font-bold text-muted-foreground">
                    {formatTime(started ? player.currentTime : player.duration)}
                </span>
            </div>
        </div>
    );
};

export default ComparisonRow;
