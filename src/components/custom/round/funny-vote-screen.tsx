import PlayerAvatar from "@/components/custom/player-avatar";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomPlayer } from "@/lib/ws/protocol";
import RoundLayout from "./round-layout";
import RoundStage from "./round-stage";
import StageTitle from "./stage-title";

type FunnyVoteScreenProps = {
    roundNumber: number;
    roundTotal: number;
    players: ScorePlayer[];
    candidates: RoomPlayer[];
    choiceId: string | null;
    secondsLeft: number | null;
    onPick: (playerId: string) => void;
    hostControls: { onNext: () => void; advancing: boolean } | null;
};

const FunnyVoteScreen = ({
    roundNumber,
    roundTotal,
    players,
    candidates,
    choiceId,
    secondsLeft,
    onPick,
    hostControls,
}: FunnyVoteScreenProps) => {
    const choice = candidates.find(({ id }) => id === choiceId);
    return (
        <RoundLayout
            roundNumber={roundNumber}
            roundTotal={roundTotal}
            players={players}
            nextStep={secondsLeft === null ? null : { label: "Fin de la partie", secondsLeft }}
            hideScores
        >
            <RoundStage>
                <StageTitle eyebrow="Dernier vote" title="Qui t'a fait le plus rire ?">
                    {choice
                        ? `Tu as voté pour ${choice.nickname}. Tu peux encore changer.`
                        : "Choisis un joueur : le plus voté gagne un titre."}
                </StageTitle>
                <ul className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
                    {candidates.map((candidate) => {
                        const chosen = candidate.id === choiceId;
                        return (
                            <li key={candidate.id}>
                                <button
                                    type="button"
                                    aria-pressed={chosen}
                                    onClick={() => onPick(candidate.id)}
                                    className={cn(
                                        "flex w-full flex-col items-center gap-2 rounded-base border-2 border-border p-4 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                                        chosen
                                            ? "bg-chart-2 shadow-shadow"
                                            : "bg-secondary-background hover:bg-chart-2/30",
                                    )}
                                >
                                    <PlayerAvatar
                                        nickname={candidate.nickname}
                                        color={candidate.color}
                                        avatarUrl={candidate.avatarUrl}
                                    />
                                    <span className="max-w-full truncate font-bold">
                                        {candidate.nickname}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
                {hostControls && (
                    <Button
                        variant="neutral"
                        disabled={hostControls.advancing}
                        onClick={hostControls.onNext}
                    >
                        Terminer le vote
                    </Button>
                )}
            </RoundStage>
        </RoundLayout>
    );
};

export default FunnyVoteScreen;
