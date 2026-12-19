export const WHEEL_SPIN_TURNS = 5;
const MAX_SPIN_MS = 4_000;
const LANDED_HOLD_MS = 1_500;

/**
 * Durée de rotation : la roue s'arrête avant la fin de la phase pour laisser lire la règle
 * tirée pendant `LANDED_HOLD_MS`.
 */
export const spinDuration = (startAt: number, deadline: number) =>
    Math.max(0, Math.min(MAX_SPIN_MS, deadline - startAt - LANDED_HOLD_MS));

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

export function spinAngle(elapsedMs: number, durationMs: number, finalAngle: number): number {
    if (elapsedMs >= durationMs) return finalAngle;
    if (elapsedMs <= 0) return 0;
    return finalAngle * easeOutCubic(elapsedMs / durationMs);
}
