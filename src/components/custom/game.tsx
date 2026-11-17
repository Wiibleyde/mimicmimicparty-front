import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { Waveform } from "./waveform";

interface GameProps {
    players: {
        name: string;
        score: number;
    }[];
    audio: Audio;
}

interface Audio {
    url: string | null;
    waveform: number[];
    replays: number;
    currentTime: number;
    duration: number;
}

const Game = ({ players, audio }: GameProps) => {
    const progress = audio.duration > 0 ? audio.currentTime / audio.duration : 0;

    return (
        <Card className="w-full flex-1 bg-white lg:w-2/3 lg:flex-none lg:shadow-none!">
            <CardContent className="w-full h-full flex flex-col items-center justify-center gap-3.5 px-4 lg:gap-5 lg:px-6">
                <img
                    src="/blob/ready.svg"
                    alt=""
                    width={110}
                    height={110}
                    className="size-22.5 select-none lg:size-27.5"
                    draggable={false}
                />
                <p className="text-muted-foreground font-mono uppercase text-xs lg:text-lg font-bold text-center">
                    Pack Animaux · son 2 sur 5
                </p>
                <p className="text-foreground font-grotesque font-bold text-5xl text-center lg:font-extrabold lg:text-[80px]">
                    Écoute bien.
                </p>
                <Waveform bars={audio.waveform} progress={progress} />
                <div className="flex flex-col items-center gap-3.5 lg:flex-row lg:gap-4">
                    <p className="text-xl text-foreground font-mono font-bold">
                        {audio.currentTime} / {audio.duration}
                    </p>
                    <Badge className="bg-chart-3">Le son passe {audio.replays} fois</Badge>
                </div>
                <div className="flex flex-row flex-wrap justify-center gap-1.5 lg:gap-3">
                    <p className="max-lg:hidden uppercase text-muted-foreground font-mono text-sm">
                        Ordre de passage
                    </p>
                    {players.map((player) => (
                        <Badge key={player.name}>{player.name}</Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

export default Game;
