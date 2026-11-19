import { type CSSProperties, useEffect, useRef, useState } from "react";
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
    winningIndex,
} from "@/lib/wheel/wheel-geometry";
import WheelHub from "./wheel-hub";

const DEFAULT_COLORS = ["#2EC4F1", "#7BE07A", "#FF3D7F", "#FFD23F"];
const DEG_PER_SECOND = 540;
const FULL_TURN = 360;

type WheelProps = {
    labels: string[];
    rotate?: boolean;
    minRotation?: number;
    maxRotation?: number;
    onFinish?: (index: number, label: string) => void;
    colors?: string[];
    size?: number;
    className?: string;
    style?: CSSProperties;
};

export default function Wheel({
    labels,
    rotate = false,
    minRotation = 3,
    maxRotation = 6,
    onFinish,
    colors = DEFAULT_COLORS,
    size = 220,
    className,
    style,
}: WheelProps) {
    const count = Math.max(labels.length, 2);
    const step = FULL_TURN / count;

    const [angle, setAngle] = useState(0);
    const [duration, setDuration] = useState(0);
    const spinning = useRef(false);

    useEffect(() => {
        if (!rotate || spinning.current) return;
        const lo = Math.min(minRotation, maxRotation);
        const hi = Math.max(minRotation, maxRotation);
        const d = lo + Math.random() * (hi - lo);

        spinning.current = true;
        setDuration(d);
        setAngle((a) => a + d * DEG_PER_SECOND + Math.random() * FULL_TURN);
    }, [rotate, minRotation, maxRotation]);

    const handleTransitionEnd = (e: React.TransitionEvent<SVGGElement>) => {
        if (e.propertyName !== "transform" || !spinning.current) return;
        spinning.current = false;
        const index = winningIndex(angle, count);
        onFinish?.(index, labels[index] ?? "");
    };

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
                onTransitionEnd={handleTransitionEnd}
                style={{
                    transformOrigin: `${WHEEL_CENTER_X}px ${WHEEL_CENTER_Y}px`,
                    transform: `rotate(${angle}deg)`,
                    transition: `transform ${duration}s cubic-bezier(0.17, 0.67, 0.12, 1)`,
                }}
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
