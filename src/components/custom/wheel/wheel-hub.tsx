import { WHEEL_CENTER_X, WHEEL_CENTER_Y, WHEEL_INK } from "@/lib/wheel/wheel-geometry";

const WheelHub = () => (
    <>
        <circle cx={WHEEL_CENTER_X} cy={WHEEL_CENTER_Y} r={26} fill={WHEEL_INK} />
        <circle
            cx={WHEEL_CENTER_X}
            cy={WHEEL_CENTER_Y}
            r={22}
            fill={WHEEL_INK}
            stroke="#fff"
            strokeWidth={3}
        />
        <text
            x={WHEEL_CENTER_X}
            y={WHEEL_CENTER_Y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#fff"
            fontSize={24}
            fontWeight={800}
            fontFamily="'Bricolage Grotesque', sans-serif"
        >
            ?
        </text>

        <polygon
            points="95,14 125,14 110,40"
            fill={WHEEL_INK}
            stroke={WHEEL_INK}
            strokeWidth={4}
            strokeLinejoin="round"
        />
    </>
);

export default WheelHub;
