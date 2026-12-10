import type { WheelRuleId } from "@/lib/ws/protocol";

export type WheelRule = {
    id: WheelRuleId;
    kind: "sabotage" | "score";
    label: string;
    description: string;
    badgeClass: string;
    fill: string;
    icon: string | null;
};

const RULES: Record<WheelRuleId, Omit<WheelRule, "id">> = {
    saturated: {
        kind: "sabotage",
        label: "Saturé",
        description: "Le son passe saturé, comme dans un vieux haut-parleur.",
        badgeClass: "bg-chart-1",
        fill: "var(--chart-1)",
        icon: "/how-to-play/sabotage-sature.svg",
    },
    double: {
        kind: "score",
        label: "×2",
        description: "Les scores de cette manche comptent double.",
        badgeClass: "bg-chart-3",
        fill: "var(--chart-3)",
        icon: null,
    },
    echo: {
        kind: "sabotage",
        label: "Écho",
        description: "Le son résonne : à toi de retrouver l'original.",
        badgeClass: "bg-chart-2",
        fill: "var(--chart-2)",
        icon: "/how-to-play/sabotage-echo.svg",
    },
    bonus: {
        kind: "score",
        label: "+50",
        description: "50 points offerts à chaque imitation notée.",
        badgeClass: "bg-chart-5",
        fill: "var(--chart-5)",
        icon: null,
    },
    transposed: {
        kind: "sabotage",
        label: "Pitch",
        description: "Le son est joué plus aigu. La note compare toujours au son original.",
        badgeClass: "bg-chart-3",
        fill: "var(--chart-3)",
        icon: "/how-to-play/sabotage-pitch.svg",
    },
    chopped: {
        kind: "sabotage",
        label: "Découpé",
        description: "Le son arrive haché, par morceaux.",
        badgeClass: "bg-chart-4",
        fill: "var(--chart-4)",
        icon: "/how-to-play/sabotage-decoupe.svg",
    },
    fart: {
        kind: "sabotage",
        label: "Pet",
        description: "Un pet s'invite par-dessus le son.",
        badgeClass: "bg-chart-5",
        fill: "var(--chart-5)",
        icon: "/how-to-play/sabotage-pet.svg",
    },
};

const WHEEL_ORDER: WheelRuleId[] = [
    "saturated",
    "double",
    "echo",
    "bonus",
    "transposed",
    "chopped",
    "fart",
];

export const WHEEL_RULES: WheelRule[] = WHEEL_ORDER.map((id) => ({ id, ...RULES[id] }));

export const SABOTAGE_RULES = WHEEL_RULES.filter((rule) => rule.kind === "sabotage");

export const wheelRuleIndex = (id: WheelRuleId) => WHEEL_ORDER.indexOf(id);

export const wheelRule = (id: WheelRuleId): WheelRule => ({ id, ...RULES[id] });
