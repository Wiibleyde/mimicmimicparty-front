import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const INK = "#1B1035";
const DEFAULT_COLORS = ["#2EC4F1", "#7BE07A", "#FF3D7F", "#FFD23F"];
const CX = 110;
const CY = 130;
const R = 98;
const DEG_PER_SECOND = 540; // vitesse moyenne de rotation
const TEXT_MID = 62; // milieu entre le moyeu (26) et le bord (98)
const TEXT_LEN = 58; // longueur disponible le long du rayon

const point = (deg: number, r = R): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

const slicePath = (start: number, end: number) => {
    const [x1, y1] = point(start);
    const [x2, y2] = point(end);
    return `M${CX} ${CY} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`;
};

type WheelProps = {
    /** Un libellé par case : le nombre de cases = labels.length (min. 2) */
    labels: string[];
    /** Passe à true pour lancer la roue (le lancement se fait au passage false → true) */
    rotate?: boolean;
    /** Durée minimale du spin, en secondes */
    minRotation?: number;
    /** Durée maximale du spin, en secondes */
    maxRotation?: number;
    /** Appelé quand la roue s'arrête, avec la case gagnante */
    onFinish?: (index: number, label: string) => void;
    colors?: string[];
    size?: number;
    className?: string;
    style?: CSSProperties;
};

export function Wheel({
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
    const step = 360 / count;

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
        setAngle((a) => a + d * DEG_PER_SECOND + Math.random() * 360);
    }, [rotate, minRotation, maxRotation]);

    const handleEnd = (e: React.TransitionEvent<SVGGElement>) => {
        if (e.propertyName !== "transform" || !spinning.current) return;
        spinning.current = false;
        // le pointeur est en haut : la case gagnante est celle qui se trouve à -angle
        const normalized = ((-angle % 360) + 360) % 360;
        const index = Math.floor(normalized / step) % count;
        onFinish?.(index, labels[index] ?? "");
    };

    const colorOf = (i: number) => {
        const wrap = i === count - 1 && i % colors.length === 0;
        return colors[(i + (wrap ? 1 : 0)) % colors.length];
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
                onTransitionEnd={handleEnd}
                style={{
                    transformOrigin: `${CX}px ${CY}px`,
                    transform: `rotate(${angle}deg)`,
                    transition: `transform ${duration}s cubic-bezier(0.17, 0.67, 0.12, 1)`,
                }}
            >
                {Array.from({ length: count }, (_, i) => (
                    <path
                        // biome-ignore lint/suspicious/noArrayIndexKey: <only index available>
                        key={i}
                        d={slicePath(i * step, (i + 1) * step)}
                        fill={colorOf(i)}
                        stroke={INK}
                        strokeWidth={4}
                        strokeLinejoin="round"
                    />
                ))}
                <circle cx={CX} cy={CY} r={R} fill="none" stroke={INK} strokeWidth={4} />

                {labels.map((label, i) => {
                    const mid = (i + 0.5) * step;
                    const flipped = mid > 180;
                    const [x, y] = point(mid, TEXT_MID);
                    const arc = (2 * Math.PI * TEXT_MID) / count; // largeur dispo en travers de la case
                    const fontSize = Math.min(14, arc * 0.45, TEXT_LEN / (label.length * 0.6 || 1));
                    return (
                        <text
                            // biome-ignore lint/suspicious/noArrayIndexKey: <only index available>
                            key={i}
                            x={x}
                            y={y}
                            transform={`rotate(${flipped ? mid + 90 : mid - 90} ${x} ${y})`}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={INK}
                            fontSize={fontSize}
                            fontWeight={700}
                            fontFamily="'DM Sans', sans-serif"
                        >
                            {label}
                        </text>
                    );
                })}
            </g>

            {/* Moyeu */}
            <circle cx={CX} cy={CY} r={26} fill={INK} />
            <circle cx={CX} cy={CY} r={22} fill={INK} stroke="#fff" strokeWidth={3} />
            <text
                x={CX}
                y={CY}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#fff"
                fontSize={24}
                fontWeight={800}
                fontFamily="'Bricolage Grotesque', sans-serif"
            >
                ?
            </text>

            {/* Pointeur */}
            <polygon
                points="95,14 125,14 110,40"
                fill={INK}
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
            />
        </svg>
    );
}
