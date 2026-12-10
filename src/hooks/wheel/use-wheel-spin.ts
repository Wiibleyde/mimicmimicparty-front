import { useEffect, useRef, useState } from "react";
import { targetAngle } from "@/lib/wheel/wheel-geometry";
import { spinAngle, spinDuration, WHEEL_SPIN_TURNS } from "@/lib/wheel/wheel-spin";

type WheelSpinOptions = {
    startAt: number | null;
    deadline: number | null;
    index: number;
    count: number;
    serverNow: () => number;
};

export type WheelSpin = { angle: number; landed: boolean };

const AT_REST: WheelSpin = { angle: 0, landed: false };

/**
 * Angle de la roue à l'instant serveur courant : tous les joueurs voient la même position, et
 * un joueur qui arrive en retard reprend l'animation là où elle en est. L'état d'une roue
 * précédente (autre `startAt`) n'est jamais renvoyé, pour ne pas dévoiler la règle suivante
 * avant le premier frame.
 */
export function useWheelSpin({
    startAt,
    deadline,
    index,
    count,
    serverNow,
}: WheelSpinOptions): WheelSpin {
    const serverNowRef = useRef(serverNow);
    serverNowRef.current = serverNow;
    const [spin, setSpin] = useState<WheelSpin & { startAt: number | null }>({
        ...AT_REST,
        startAt: null,
    });

    useEffect(() => {
        if (startAt === null || deadline === null) return;
        const finalAngle = targetAngle(index, count, WHEEL_SPIN_TURNS);
        const durationMs = spinDuration(startAt, deadline);
        let frame = 0;
        const update = () => {
            const elapsed = serverNowRef.current() - startAt;
            const landed = elapsed >= durationMs;
            setSpin({ angle: spinAngle(elapsed, durationMs, finalAngle), landed, startAt });
            if (!landed) frame = requestAnimationFrame(update);
        };
        update();
        return () => cancelAnimationFrame(frame);
    }, [startAt, deadline, index, count]);

    if (startAt === null || spin.startAt !== startAt) return AT_REST;
    return { angle: spin.angle, landed: spin.landed };
}
