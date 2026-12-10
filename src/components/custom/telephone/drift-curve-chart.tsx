import { driftCurve } from "@/lib/telephone/drift-curve";
import type { ChainLink } from "@/lib/ws/protocol";

const WIDTH = 300;
const HEIGHT = 100;
const PADDING = 16;
const TOP_PADDING = 24;
const POINT_RADIUS = 5;
const LABEL_OFFSET = 9;

type DriftCurveChartProps = {
    links: ChainLink[];
    revealOrder: readonly string[];
};

const DriftCurveChart = ({ links, revealOrder }: DriftCurveChartProps) => {
    const points = driftCurve(links, revealOrder, WIDTH, HEIGHT);
    const scores = points.map(({ score }) => Math.round(score));

    return (
        <figure className="flex w-full flex-col gap-1.5">
            <svg
                viewBox={`${-PADDING} ${-TOP_PADDING} ${WIDTH + 2 * PADDING} ${HEIGHT + PADDING + TOP_PADDING}`}
                role="img"
                aria-label={`Courbe de dérive : ${scores.join(", ")}`}
                className="h-auto w-full rounded-base border-2 border-border bg-background"
            >
                <line
                    x1={0}
                    y1={HEIGHT}
                    x2={WIDTH}
                    y2={HEIGHT}
                    className="stroke-muted-foreground"
                    strokeDasharray="4 4"
                />
                <polyline
                    points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
                    fill="none"
                    className="stroke-foreground"
                    strokeWidth={3}
                    strokeLinejoin="round"
                />
                {points.map((point, index) => (
                    <g key={point.playerId ?? "original"}>
                        <circle
                            cx={point.x}
                            cy={point.y}
                            r={POINT_RADIUS}
                            className={index === 0 ? "fill-chart-2" : "fill-main"}
                            stroke="currentColor"
                            strokeWidth={2}
                        />
                        <text
                            x={point.x}
                            y={point.y - LABEL_OFFSET}
                            textAnchor="middle"
                            className="fill-foreground font-mono text-[10px] font-bold"
                        >
                            {scores[index]}
                        </text>
                    </g>
                ))}
            </svg>
            <figcaption className="text-xs text-muted-foreground">
                Ressemblance avec le son original, maillon après maillon.
            </figcaption>
        </figure>
    );
};

export default DriftCurveChart;
