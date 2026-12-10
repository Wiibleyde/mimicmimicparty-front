import type { TakeScore, WheelRuleId } from "@/lib/ws/protocol";

const DOUBLE_FACTOR = 2;
const BONUS_POINTS = 50;

export type RuleBoost = { baseTotal: number; label: string };

/**
 * Le back applique la règle au `total` à la soumission (`applyRule` de `wheel-rules.ts`) :
 * on retrouve ici la note de la prise seule, sur 100, pour le verdict.
 */
export function ruleBoost(rule: WheelRuleId, score: TakeScore): RuleBoost | null {
    if (score.pitch === null && score.rhythm === null) return null;
    if (rule === "double") return { baseTotal: score.total / DOUBLE_FACTOR, label: "×2" };
    if (rule === "bonus")
        return { baseTotal: score.total - BONUS_POINTS, label: `+${BONUS_POINTS}` };
    return null;
}
