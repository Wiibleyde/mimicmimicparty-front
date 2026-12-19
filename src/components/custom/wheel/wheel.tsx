import type { CSSProperties, Ref } from "react";
import { cn } from "@/lib/utils";
import {
    labelFontSize,
    point,
    sliceColor,
    slicePath,
    WHEEL_CENTER_X,
    WHEEL_CENTER_Y,
    WHEEL_INK,
    WHEEL_LABEL_RADIUS,
    WHEEL_RADIUS,
} from "@/lib/wheel/wheel-geometry";
import WheelHub from "./wheel-hub";

const DEFAULT_COLORS = ["#2EC4F1", "#7BE07A", "#FF3D7F", "#FFD23F"];
const FULL_TURN = 360;

type WheelProps = {
    labels: string[];
    /** Groupe qui tourne : la rotation est posée directement sur son `style.transform`. */
    rotorRef?: Ref<SVGGElement>;
    colors?: string[];
    size?: number;
    className?: string;
    style?: CSSProperties;
};

export default function Wheel({
    labels,
    rotorRef,
    colors = DEFAULT_COLORS,
    size = 220,
    className,
    style,
}: WheelProps) {
    const count = Math.max(labels.length, 2);
    const step = FULL_TURN / count;

    return (
        <svg
            width={size}
            height={(size * 240) / 220}
            viewBox="0 0 220 240"
            className={cn("select-none", className)}
            style={style}
            role="img"
            aria-label="Roue des bonus et sabotages"
        >
            <g
                ref={rotorRef}
                style={{ transformOrigin: `${WHEEL_CENTER_X}px ${WHEEL_CENTER_Y}px` }}
            >
                {Array.from({ length: count }, (_, i) => (
                    <path
                        // biome-ignore lint/suspicious/noArrayIndexKey: cases à position fixe, sans identifiant
                        key={i}
                        d={slicePath(i * step, (i + 1) * step)}
                        fill={sliceColor(colors, i, count)}
                        stroke={WHEEL_INK}
                        strokeWidth={4}
                        strokeLinejoin="round"
                    />
                ))}
                <circle
                    cx={WHEEL_CENTER_X}
                    cy={WHEEL_CENTER_Y}
                    r={WHEEL_RADIUS}
                    fill="none"
                    stroke={WHEEL_INK}
                    strokeWidth={4}
                />

                {labels.map((label, i) => {
                    const mid = (i + 0.5) * step;
                    const flipped = mid > 180;
                    const [x, y] = point(mid, WHEEL_LABEL_RADIUS);
                    return (
                        <text
                            // biome-ignore lint/suspicious/noArrayIndexKey: cases à position fixe, sans identifiant
                            key={i}
                            x={x}
                            y={y}
                            transform={`rotate(${flipped ? mid + 90 : mid - 90} ${x} ${y})`}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={WHEEL_INK}
                            fontSize={labelFontSize(label, count)}
                            fontWeight={700}
                            fontFamily="'DM Sans', sans-serif"
                        >
                            {label}
                        </text>
                    );
                })}
            </g>

            <WheelHub />
        </svg>
    );
}
