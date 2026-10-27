import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import Player from "./player";
import VoiceChat from "./voicechat";

interface ScoreProps {
    players: {
        name: string;
        score: number;
    }[];
    chatEnabled: boolean;
}

const Score = ({ chatEnabled, players }: ScoreProps) => {
    return (
        <Card className="w-1/3 self-stretch flex bg-white shadow-none">
            <CardHeader className="flex flex-row justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Scores</h2>
                <p className="text-[12px] font-bold text-muted-foreground">
                    {players.length} joueurs
                </p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2.5">
                {players.map((player) => (
                    <Player
                        key={player.name}
                        name={player.name}
                        score={player.score}
                        color="bg-main"
                    />
                ))}
            </CardContent>
            <CardFooter>
                <VoiceChat enabled={chatEnabled} />
            </CardFooter>
        </Card>
    );
};

export default Score;
