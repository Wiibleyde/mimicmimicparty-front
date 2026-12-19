import AudioPlayer from "@/components/custom/audio-player";
import { Button } from "@/components/ui/button";
import type { UseWebSocketResult } from "@/hooks/realtime/use-web-socket";
import { apiUrl } from "@/lib/api/url";
import type { RoomState } from "@/lib/lobby/room-state";
import { voteHeadline, voteRows } from "@/lib/public-vote/vote-results";
import type { PhaseRound, PhaseVote } from "@/lib/ws/protocol";
import VoteBars from "./vote-bars";

type WatchVoteProps = {
    round: PhaseRound;
    vote: PhaseVote;
    roomState: RoomState | null;
    votedId: string | null;
    send: UseWebSocketResult["send"];
};

const WatchVote = ({ round, vote, roomState, votedId, send }: WatchVoteProps) => {
    const rows = voteRows(vote, roomState);
    const votedName = rows.find((row) => row.playerId === votedId)?.name;
    if (rows.length === 0) return null;

    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-center font-grotesque text-xl font-bold text-foreground">
                {voteHeadline(vote, roomState)}
            </h2>
            <VoteBars
                rows={rows}
                renderActions={({ playerId, name, takeUrl }) => (
                    <>
                        {takeUrl && (
                            <AudioPlayer src={apiUrl(takeUrl)} label={`Imitation de ${name}`} />
                        )}
                        {vote.status === "open" && (
                            <Button
                                type="button"
                                variant={playerId === votedId ? "default" : "neutral"}
                                aria-pressed={playerId === votedId}
                                onClick={() =>
                                    send({
                                        type: "vote",
                                        payload: { roundId: round.id, targetPlayerId: playerId },
                                    })
                                }
                            >
                                {playerId === votedId ? "Ton vote" : `Voter pour ${name}`}
                            </Button>
                        )}
                    </>
                )}
            />
            <p role="status" className="text-center text-sm text-muted-foreground">
                {votedName && `Vote enregistré pour ${votedName}.`}
                {votedName && vote.status === "open" && " Tu peux changer jusqu'à la clôture."}
            </p>
        </section>
    );
};

export default WatchVote;
