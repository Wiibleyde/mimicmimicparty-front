import { Badge } from "../ui/badge"
import { Card, CardContent } from "../ui/card"
import { Waveform } from "./waveform"

interface GameProps {
    players: {
        name: string
        score: number
    }[]
    audio: Audio
}

interface Audio {
    url: string | null;
    waveform: number[];
    replays: number;
    currentTime: number;
    duration: number;
}

const Game = ({
    players,
    audio
}: GameProps) => {
    const progress = audio.duration > 0 ? audio.currentTime / audio.duration : 0

    return (
        <Card className="w-2/3 bg-white shadow-none!">
            <CardContent className="w-full h-full flex flex-col items-center justify-center gap-5">
                <img src="/public/blob/ready.svg" alt="" width={110} height={110} />
                <p className="text-muted-foreground font-mono uppercase text-lg font-bold">
                    Pack Animaux · son 2 sur 5
                </p>
                <p className="text-foreground font-grotesque font-extrabold text-[80px]">
                    Écoute bien.
                </p>
                <Waveform bars={audio.waveform} progress={progress} />
                <div className="flex flex-row gap-4">
                    <p className="text-xl text-foreground font-mono font-bold">
                        {audio.currentTime} / {audio.duration}
                    </p>
                    <Badge className="bg-chart-3">
                        Le son passe {audio.replays} fois
                    </Badge>
                </div>
                <div className="flex flex-row gap-3">
                    <p className="uppercase text-muted-foreground font-mono text-sm">
                        Ordre de passage
                    </p>
                    {players.map((player) => (
                        <Badge key={player.name}>
                            {player.name}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export default Game