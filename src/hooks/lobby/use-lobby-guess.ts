import { useState } from "react";
import type { ClientMessage, ErrorCode } from "@/lib/ws/protocol";

type PendingGuess = { roundId: string; choice: number };

export function useLobbyGuess(send: (message: ClientMessage) => boolean) {
    const [pending, setPending] = useState<PendingGuess | null>(null);

    const guess = (roundId: string, choice: number) => {
        if (send({ type: "guess", payload: { roundId, choice } })) setPending({ roundId, choice });
    };

    const handleRefusal = (code: ErrorCode) => {
        if (code !== "INVALID_GUESS") return false;
        setPending(null);
        return true;
    };

    const pendingChoice = (roundId: string | undefined) =>
        pending && pending.roundId === roundId ? pending.choice : null;

    const reset = () => setPending(null);

    return { guess, handleRefusal, pendingChoice, reset };
}
