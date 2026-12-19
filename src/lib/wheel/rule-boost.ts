import type { WheelRuleId } from "@/lib/ws/protocol";
import { wheelRule } from "./wheel-rules";

/** « ×2 : 14 pts » quand la roue a changé le total de la prise, `null` sinon. */
export function ruleBoost(
    rule: WheelRuleId | null,
    total: number,
    boostedTotal: number | null,
): string | null {
    if (rule === null || boostedTotal === null || boostedTotal === total) return null;
    return `${wheelRule(rule).label} : ${Math.round(boostedTotal)} pts`;
}
