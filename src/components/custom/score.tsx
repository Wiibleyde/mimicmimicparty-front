import { Card, CardContent, CardFooter, CardHeader } from "../ui/card"
import Player from "./player"
import VoiceChat from "./voicechat"

const players = [
    {
        name: "Joueur 1",
        score: 10,
    },
    {
        name: "Joueur 2",
        score: 20,
    },
    {
        name: "Joueur 3",
        score: 30,
    },
]

const chatEnabled = true;

const Score = () => {
    return (
        <Card className="w-1/3 self-stretch flex bg-white shadow-none">
            <CardHeader className="flex flex-row justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">
                    Scores
                </h2>
                <p className="text-[12px] font-bold text-muted-foreground">
                    3 joueurs
                </p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2.5">
                {players.map((player) => (
                    <Player key={player.name} name={player.name} score={player.score} color="bg-main" />
                ))}

            </CardContent>
            <CardFooter>
                <VoiceChat enabled={chatEnabled} />
            </CardFooter>
        </Card>
    )
}

export default Score