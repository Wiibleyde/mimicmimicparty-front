export const MIN_ROUNDS = 1;
export const MAX_ROUNDS = 10;
export const DEFAULT_ROUNDS = 3;

export function roundsLabel(rounds: number): string {
    return `${rounds} manche${rounds > 1 ? "s" : ""}`;
}
