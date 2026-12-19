import { useEffect, useRef } from "react";
import type { LivePitchTrack } from "@/lib/take/live-pitch";
import { type CurvePoint, pitchCurveGeometry } from "@/lib/take/pitch-curve";
import type { SoundFeatures } from "@/lib/ws/protocol";

const REFERENCE_STROKE_WIDTH = 4;
const VOICE_STROKE_WIDTH = 3;

type PitchCurveProps = {
    track: Pick<LivePitchTrack, "points">;
    reference: SoundFeatures | null;
    durationSeconds: number;
    live: boolean;
    voiceLabel?: string;
    description?: string;
};

function stroke(
    context: CanvasRenderingContext2D,
    runs: CurvePoint[][],
    color: string,
    width: number,
) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineJoin = "round";
    context.lineCap = "round";
    for (const run of runs) {
        context.beginPath();
        for (const [i, { x, y }] of run.entries()) {
            if (i === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
        }
        if (run.length === 1) context.lineTo((run[0]?.x ?? 0) + 0.5, run[0]?.y ?? 0);
        context.stroke();
    }
}

const PitchCurve = ({
    track,
    reference,
    durationSeconds,
    live,
    voiceLabel = "Ta voix",
    description = "Hauteur de ta voix en direct, comparée au son à imiter",
}: PitchCurveProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;
        const style = getComputedStyle(canvas);
        const referenceColor = style.getPropertyValue("--chart-3").trim() || "#2ec4f1";
        const voiceColor = style.getPropertyValue("--chart-1").trim() || "#ff3d7f";

        const draw = () => {
            const ratio = window.devicePixelRatio || 1;
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            if (canvas.width !== Math.round(width * ratio))
                canvas.width = Math.round(width * ratio);
            if (canvas.height !== Math.round(height * ratio)) {
                canvas.height = Math.round(height * ratio);
            }
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            context.clearRect(0, 0, width, height);
            const geometry = pitchCurveGeometry({
                voice: track.points(),
                reference,
                durationMs: durationSeconds * 1000,
                width,
                height,
            });
            stroke(context, geometry.reference, referenceColor, REFERENCE_STROKE_WIDTH);
            stroke(context, geometry.voice, voiceColor, VOICE_STROKE_WIDTH);
        };

        draw();
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(draw);
        resize?.observe(canvas);
        let frame = 0;
        let drawnPoints = track.points().length;
        const loop = () => {
            if (track.points().length !== drawnPoints) {
                drawnPoints = track.points().length;
                draw();
            }
            frame = requestAnimationFrame(loop);
        };
        if (live) frame = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(frame);
            resize?.disconnect();
        };
    }, [track, reference, durationSeconds, live]);

    const referenceHasMelody = reference?.pitch.some((midi) => midi !== null) ?? false;

    return (
        <figure className="flex w-full max-w-130 flex-col gap-1.5">
            <p className="font-mono text-xs leading-[1.3] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                La mélodie
            </p>
            <canvas
                ref={canvasRef}
                role="img"
                aria-label={description}
                className="h-24 w-full rounded-base border-2 border-border bg-secondary-background"
            />
            <figcaption className="flex flex-wrap justify-center gap-4 text-xs font-bold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <span className="inline-block h-1 w-5 rounded-full bg-chart-1" aria-hidden />
                    {voiceLabel}
                </span>
                {referenceHasMelody && (
                    <span className="flex items-center gap-1.5">
                        <span
                            className="inline-block h-1 w-5 rounded-full bg-chart-3"
                            aria-hidden
                        />
                        Son à imiter
                    </span>
                )}
                {reference && !referenceHasMelody && <span>Pas de mélodie dans ce son</span>}
            </figcaption>
        </figure>
    );
};

export default PitchCurve;
