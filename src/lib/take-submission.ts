import type { PhaseChange } from "@/lib/ws/protocol";

export const SUBMIT_MARGIN_MS = 2_000;

/**
 * Fin de la prise, `SUBMIT_MARGIN_MS` avant la fin de la phase `imitating` : le back ignore toute
 * soumission arrivée après, il faut donc le temps d'arrêter la capture, de l'analyser et d'envoyer.
 */
export const takeDeadline = (imitatingDeadline: number | null): number | null =>
    imitatingDeadline === null ? null : imitatingDeadline - SUBMIT_MARGIN_MS;

export function submissionRoundId(game: PhaseChange | null, playerId: string): string | null {
    if (game?.phase !== "imitating" || !game.round) return null;
    if (game.round.skippedIds.includes(playerId)) return null;
    return game.round.id;
}
