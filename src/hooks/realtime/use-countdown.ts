import { useEffect, useRef, useState } from "react";

const TICK_MS = 250;

const secondsUntil = (deadline: number | null, now: number) =>
    deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));

/** Secondes restantes avant `deadline` (arrondi au-dessus), `null` tant qu'il n'y a pas de deadline. */
export function useCountdown(deadline: number | null, serverNow: () => number): number | null {
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;
    const [secondsLeft, setSecondsLeft] = useState(() =>
        secondsUntil(deadline, serverNowRef.current()),
    );

    useEffect(() => {
        setSecondsLeft(secondsUntil(deadline, serverNowRef.current()));
        if (deadline === null) return;
        const intervalId = setInterval(() => {
            setSecondsLeft(secondsUntil(deadline, serverNowRef.current()));
        }, TICK_MS);
        return () => clearInterval(intervalId);
    }, [deadline]);

    return secondsLeft;
}
