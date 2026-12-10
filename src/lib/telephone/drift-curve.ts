import type { ChainLink } from "@/lib/ws/protocol";

const ORIGINAL_SCORE = 100;

export type DriftPoint = { playerId: string | null; score: number; x: number; y: number };

/**
 * Courbe de dérive dans une zone `width` x `height` : l'original (100) à gauche, puis le score par
 * rapport à l'original de chaque maillon révélé. L'axe horizontal compte tous les maillons à révéler
 * (`revealOrder`), pour que les points ne bougent pas au fil du reveal.
 */
export function driftCurve(
    links: ChainLink[],
    revealOrder: readonly string[],
    width: number,
    height: number,
): DriftPoint[] {
    const slots = revealOrder.length;
    const step = slots > 0 ? width / slots : 0;
    const scores = [
        { playerId: null, score: ORIGINAL_SCORE },
        ...links.flatMap((link) =>
            link.originalScore === null
                ? []
                : [{ playerId: link.playerId, score: link.originalScore }],
        ),
    ];
    return scores.map((point, index) => ({
        ...point,
        x: index * step,
        y: height - (Math.min(Math.max(point.score, 0), ORIGINAL_SCORE) / ORIGINAL_SCORE) * height,
    }));
}
