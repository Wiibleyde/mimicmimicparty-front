import PlayerAvatar from "@/components/custom/player-avatar";
import type { ScorePlayer } from "@/components/custom/scoreboard/score";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { RoomPlayer } from "@/lib/ws/protocol";
import RoundLayout from "./round-layout";

type FunnyVoteScreenProps = {
    roomCode: string;
    players: ScorePlayer[];
    candidates: RoomPlayer[];
    choiceId: string | null;
    secondsLeft: number | null;
    onPick: (playerId: string) => void;
    hostControls: { onNext: () => void; advancing: boolean } | null;
};

const FunnyVoteScreen = ({
    roomCode,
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
            roomCode={roomCode}
            players={players}
            chatDescription="Chat coupé pendant le vote."
        >
            <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
                <CardContent className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 lg:px-6">
                    <h2 className="text-center font-bold text-xl">Le plus drôle</h2>
                    {secondsLeft !== null && (
                        <p className="font-bold text-muted-foreground">
                            Temps restant : <span aria-live="off">{secondsLeft} s</span>
                        </p>
                    )}
                    <ul className="flex w-full max-w-md flex-col gap-2">
                        {candidates.map((candidate) => {
                            const chosen = candidate.id === choiceId;
                            return (
                                <li key={candidate.id}>
                                    <Button
                                        type="button"
                                        variant={chosen ? "default" : "neutral"}
                                        aria-pressed={chosen}
                                        className="w-full justify-start gap-3"
                                        onClick={() => onPick(candidate.id)}
                                    >
                                        <PlayerAvatar
                                            nickname={candidate.nickname}
                                            color={candidate.color}
                                            avatarUrl={candidate.avatarUrl}
                                            size="sm"
                                        />
                                        {candidate.nickname}
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                    <p role="status" className="text-center text-muted-foreground text-sm">
                        {choice
                            ? `Ton vote : ${choice.nickname}. Tu peux le changer.`
                            : "Choisis le joueur le plus drôle."}
                    </p>
                    {hostControls && (
                        <Button disabled={hostControls.advancing} onClick={hostControls.onNext}>
                            Suivant
                        </Button>
                    )}
                </CardContent>
            </Card>
        </RoundLayout>
    );
};

export default FunnyVoteScreen;
