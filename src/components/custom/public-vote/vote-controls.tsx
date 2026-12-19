import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import { DEFAULT_VOTE_SECONDS, VOTE_DURATIONS_SECONDS } from "@/lib/public-vote/vote-durations";
import type { PhaseRound, PhaseVote } from "@/lib/ws/protocol";

type VoteControlsProps = {
    round: PhaseRound;
    status: PhaseVote["status"];
    send: LobbyConnection["send"];
    onNext: () => void;
    /** `next` déjà envoyé : un double clic passerait deux étapes. */
    advancing: boolean;
};

const VoteControls = ({ round, status, send, onNext, advancing }: VoteControlsProps) => {
    const [seconds, setSeconds] = useState(DEFAULT_VOTE_SECONDS);

    if (status === "open") {
        return (
            <Button type="button" size="lg" onClick={() => send({ type: "close_vote" })}>
                Clôturer le vote
            </Button>
        );
    }
    if (status === "closed") {
        return (
            <Button type="button" size="lg" disabled={advancing} onClick={onNext}>
                {round.index + 1 < round.total ? "Manche suivante" : "Continuer"}
            </Button>
        );
    }
    return (
        <div className="flex w-full flex-col gap-3">
            <fieldset className="flex flex-wrap items-center justify-center gap-2">
                <legend className="mb-2 text-center text-sm font-bold">Durée du vote</legend>
                {VOTE_DURATIONS_SECONDS.map((duration) => (
                    <Button
                        key={duration}
                        type="button"
                        size="sm"
                        variant={duration === seconds ? "default" : "neutral"}
                        aria-pressed={duration === seconds}
                        onClick={() => setSeconds(duration)}
                    >
                        {duration} s
                    </Button>
                ))}
            </fieldset>
            <Button
                type="button"
                size="lg"
                onClick={() =>
                    send({
                        type: "open_vote",
                        payload: { roundId: round.id, duration: seconds * 1000 },
                    })
                }
            >
                Ouvrir le vote
            </Button>
            <Button type="button" variant="neutral" disabled={advancing} onClick={onNext}>
                Passer sans vote
            </Button>
        </div>
    );
};

export default VoteControls;
