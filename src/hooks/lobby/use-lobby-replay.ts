import { useCallback, useEffect, useState } from "react";
import { getLobbySession, storeKeepTakes } from "@/lib/lobby/session";
import type { ReplayState, ReplayTake } from "@/lib/ws/protocol";
import type { LobbyConnection } from "./lobby-connection";

export type ReplayCommand = { take: ReplayTake; positionMs: number; playing: boolean };

export function useLobbyReplay(
    roomCode: string,
    { status, send, serverNow }: Pick<LobbyConnection, "status" | "send" | "serverNow">,
) {
    const [takes, setTakes] = useState<ReplayTake[]>([]);
    const [state, setState] = useState<ReplayState | null>(null);
    const [keepTakes, setKeepTakes] = useState(
        () => getLobbySession(roomCode)?.keepTakesConsent === true,
    );

    useEffect(() => {
        if (status === "open") send({ type: "keep_takes", payload: { keep: keepTakes } });
    }, [status, keepTakes, send]);

    const changeKeepTakes = useCallback(
        (keep: boolean) => {
            setKeepTakes(keep);
            storeKeepTakes(roomCode, keep);
        },
        [roomCode],
    );

    const control = ({ take, positionMs, playing }: ReplayCommand, forRoom: boolean) => {
        const target = {
            roundId: take.roundId,
            playerId: take.playerId,
            positionMs: Math.round(positionMs),
        };
        if (forRoom) {
            send({ type: "replay_control", payload: { ...target, playing } });
            return;
        }
        setState({ ...target, startAt: playing ? serverNow() : null });
    };

    const reset = useCallback(() => {
        setTakes([]);
        setState(null);
    }, []);

    return {
        takes,
        state,
        keepTakes,
        changeKeepTakes,
        control,
        applyTakes: setTakes,
        applyState: setState,
        reset,
    };
}
