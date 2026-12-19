import VoiceChat from "@/components/custom/round/voice-chat";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import Player from "./score-row";

export interface ScorePlayer {
    name: string;
    score: number;
    color?: string;
    avatarUrl?: string | null;
    badge?: React.ReactNode;
    highlighted?: boolean;
    focused?: boolean;
    playerId?: string;
    selectable?: boolean;
}

interface ScoreProps {
    players: ScorePlayer[];
    chatEnabled: boolean;
    chatDescription?: string;
    onSelectPlayer?: (playerId: string) => void;
}

const Score = ({ chatEnabled, chatDescription, players, onSelectPlayer }: ScoreProps) => {
    return (
        <Card className="flex self-stretch bg-white shadow-none max-lg:border-0 max-lg:bg-transparent max-lg:py-0 lg:w-1/3">
            <CardHeader className="flex flex-row justify-between items-center max-lg:hidden lg:px-5">
                <h2 className="text-2xl font-bold text-foreground">Scores</h2>
                <p className="text-[12px] font-bold text-muted-foreground">
                    {players.length} joueurs
                </p>
            </CardHeader>
            <CardContent className="grid flex-1 grid-cols-3 gap-2 max-lg:px-0 lg:px-5 lg:flex lg:flex-col lg:gap-2.5">
                {players.map((player) => {
                    const playerId = player.playerId;
                    if (onSelectPlayer && player.selectable && playerId) {
                        return (
                            <button
                                key={player.name}
                                type="button"
                                aria-label={`Réécouter la prise de ${player.name}`}
                                onClick={() => onSelectPlayer(playerId)}
                            >
                                <Player
                                    name={player.name}
                                    score={player.score}
                                    color={player.color ?? "bg-main"}
                                    avatarUrl={player.avatarUrl}
                                    badge={player.badge}
                                    highlighted={player.highlighted}
                                    focused={player.focused}
                                />
                            </button>
                        );
                    }
                    return (
                        <Player
                            key={player.name}
                            name={player.name}
                            score={player.score}
                            color={player.color ?? "bg-main"}
                            avatarUrl={player.avatarUrl}
                            badge={player.badge}
                            highlighted={player.highlighted}
                            focused={player.focused}
                        />
                    );
                })}
            </CardContent>
            <CardFooter className="max-lg:hidden lg:px-5">
                <VoiceChat enabled={chatEnabled} description={chatDescription} className="w-full" />
            </CardFooter>
        </Card>
    );
};

export default Score;
