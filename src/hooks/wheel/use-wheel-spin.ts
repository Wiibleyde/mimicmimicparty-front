import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { targetAngle } from "@/lib/wheel/wheel-geometry";
import { spinAngle, spinDuration, WHEEL_SPIN_TURNS } from "@/lib/wheel/wheel-spin";

type WheelSpinOptions = {
    rotorRef: RefObject<SVGGElement | null>;
    startAt: number | null;
    deadline: number | null;
    index: number;
    count: number;
    serverNow: () => number;
};

/**
 * Fait tourner la roue à l'heure serveur : tous les joueurs voient la même position, et un
 * joueur qui arrive en retard reprend l'animation là où elle en est. L'angle est écrit
 * directement sur le DOM à chaque frame, sans rendu React ; seul l'arrêt en déclenche un.
 * Renvoie `true` une fois la roue arrêtée, jamais pour une roue précédente (autre `startAt`).
 */
export function useWheelSpin({
    rotorRef,
    startAt,
    deadline,
    index,
    count,
    serverNow,
}: WheelSpinOptions): boolean {
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;
    const [landedStartAt, setLandedStartAt] = useState<number | null>(null);

    useLayoutEffect(() => {
        if (startAt === null || deadline === null) return;
        const finalAngle = targetAngle(index, count, WHEEL_SPIN_TURNS);
        const durationMs = spinDuration(startAt, deadline);
        let frame = 0;
        const update = () => {
            const elapsed = serverNowRef.current() - startAt;
            const angle = spinAngle(elapsed, durationMs, finalAngle);
            if (rotorRef.current) rotorRef.current.style.transform = `rotate(${angle}deg)`;
            if (elapsed >= durationMs) setLandedStartAt(startAt);
            else frame = requestAnimationFrame(update);
        };
        update();
        return () => cancelAnimationFrame(frame);
    }, [rotorRef, startAt, deadline, index, count]);

    return startAt !== null && landedStartAt === startAt;
}
