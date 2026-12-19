import AudioPlayer from "@/components/custom/audio-player";
import VoteBars from "@/components/custom/public-vote/vote-bars";
import VoteControls from "@/components/custom/public-vote/vote-controls";
import RoundLayout from "@/components/custom/round/round-layout";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Card, CardContent } from "@/components/ui/card";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import { apiUrl } from "@/lib/api/url";
import type { RoomState } from "@/lib/lobby/room-state";
import { spectatorCountLabel } from "@/lib/public-vote/spectator-count";
import { voteHeadline, voteRows } from "@/lib/public-vote/vote-results";
import type { Phase, PhaseRound, PhaseVote } from "@/lib/ws/protocol";

export const VOTE_PHASES: Phase[] = ["voting", "results"];

type LobbyVoteViewProps = {
    roomCode: string;
    round: PhaseRound;
    vote: PhaseVote;
    roomState: RoomState | null;
    players: ScorePlayer[];
    secondsLeft: number | null;
    spectatorCount: number;
    isHost: boolean;
    send: LobbyConnection["send"];
    onNext: () => void;
    advancing: boolean;
};

const LobbyVoteView = ({
    roomCode,
    round,
    vote,
    roomState,
    players,
    secondsLeft,
    spectatorCount,
    isHost,
    send,
    onNext,
    advancing,
}: LobbyVoteViewProps) => (
    <RoundLayout
        roomCode={roomCode}
        roundLabel={`Manche ${round.index + 1} / ${round.total}`}
        players={players}
        chatDescription="Chat coupé pendant le vote du public."
    >
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="flex w-full flex-col items-center gap-5 px-4 lg:px-6">
                <h1 className="text-center font-grotesque text-3xl font-bold text-foreground">
                    {voteHeadline(vote, roomState)}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {spectatorCountLabel(spectatorCount)}
                    {secondsLeft !== null && ` · ${secondsLeft} s`}
                </p>
                <VoteBars
                    rows={voteRows(vote, roomState)}
                    renderActions={({ takeUrl, name }) =>
                        takeUrl && (
                            <AudioPlayer src={apiUrl(takeUrl)} label={`Imitation de ${name}`} />
                        )
                    }
                />
                {isHost ? (
                    <VoteControls
                        round={round}
                        status={vote.status}
                        send={send}
                        onNext={onNext}
                        advancing={advancing}
                    />
                ) : (
                    vote.status === "pending" && (
                        <p className="text-center text-sm text-muted-foreground">
                            L'hôte ouvre le vote quand il est prêt.
                        </p>
                    )
                )}
            </CardContent>
        </Card>
    </RoundLayout>
);

export default LobbyVoteView;
