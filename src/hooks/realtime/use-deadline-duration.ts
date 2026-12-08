import { useMemo, useRef } from "react";

/** Secondes entre l'instant où `deadline` est reçue et `deadline`, figées tant que `deadline` ne change pas. */
export function useDeadlineDuration(
    deadline: number | null,
    serverNow: () => number,
    fallbackSeconds: number,
): number {
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;
    return useMemo(
        () =>
            deadline === null
                ? fallbackSeconds
                : Math.max(1, Math.round((deadline - serverNowRef.current()) / 1000)),
        [deadline, fallbackSeconds],
    );
}
