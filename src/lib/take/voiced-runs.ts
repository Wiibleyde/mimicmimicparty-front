/** Découpe un contour en tronçons continus : une trame non voisée coupe la courbe. */
export function voicedRuns<P extends { midi: number | null }, R>(
    points: P[],
    toPoint: (point: P) => R,
): R[][] {
    const runs: R[][] = [];
    let run: R[] = [];
    for (const point of points) {
        if (point.midi === null) {
            if (run.length > 0) runs.push(run);
            run = [];
        } else {
            run.push(toPoint(point));
        }
    }
    if (run.length > 0) runs.push(run);
    return runs;
}
