import AudioPlayer from "@/components/custom/audio-player";
import VoteBars from "@/components/custom/public-vote/vote-bars";
import VoteControls from "@/components/custom/public-vote/vote-controls";
import RoundLayout from "@/components/custom/round/round-layout";
import RoundStage from "@/components/custom/round/round-stage";
import StageTitle from "@/components/custom/round/stage-title";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import type { LobbyConnection } from "@/hooks/lobby/lobby-connection";
import { apiUrl } from "@/lib/api/url";
import type { RoomState } from "@/lib/lobby/room-state";
import { spectatorCountLabel } from "@/lib/public-vote/spectator-count";
import { voteHeadline, voteRows } from "@/lib/public-vote/vote-results";
import type { Phase, PhaseRound, PhaseVote } from "@/lib/ws/protocol";

export const VOTE_PHASES: Phase[] = ["voting", "results"];

type LobbyVoteViewProps = {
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
    <RoundLayout roundNumber={round.index + 1} roundTotal={round.total} players={players}>
        <RoundStage>
            <StageTitle title={voteHeadline(vote, roomState)}>
                {spectatorCountLabel(spectatorCount)}
                {secondsLeft !== null && ` · ${secondsLeft} s`}
            </StageTitle>
            <VoteBars
                rows={voteRows(vote, roomState)}
                renderActions={({ takeUrl, name }) =>
                    takeUrl && <AudioPlayer src={apiUrl(takeUrl)} label={`Imitation de ${name}`} />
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
        </RoundStage>
    </RoundLayout>
);

export default LobbyVoteView;
