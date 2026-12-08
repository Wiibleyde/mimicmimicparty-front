import Waveform from "@/components/custom/round/waveform";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface GameProps {
    label: string;
    title?: string;
    players?: {
        name: string;
        score: number;
    }[];
    audio: Audio;
}

interface Audio {
    url: string | null;
    waveform: number[];
    replays?: number;
    currentTime: number;
    duration: number;
}

const Game = ({ label, title = "Écoute bien.", players = [], audio }: GameProps) => {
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
                    {label}
                </p>
                <p className="text-foreground font-grotesque font-bold text-5xl text-center lg:font-extrabold lg:text-[80px]">
                    {title}
                </p>
                <Waveform bars={audio.waveform} progress={progress} />
                <div className="flex flex-col items-center gap-3.5 lg:flex-row lg:gap-4">
                    <p className="text-xl text-foreground font-mono font-bold">
                        {Math.round(audio.currentTime)} / {Math.round(audio.duration)}
                    </p>
                    {audio.replays !== undefined && (
                        <Badge className="bg-chart-3">Le son passe {audio.replays} fois</Badge>
                    )}
                </div>
                {players.length > 0 && (
                    <div className="flex flex-row flex-wrap justify-center gap-1.5 lg:gap-3">
                        <p className="max-lg:hidden uppercase text-muted-foreground font-mono text-sm">
                            Ordre de passage
                        </p>
                        {players.map((player) => (
                            <Badge key={player.name}>{player.name}</Badge>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default Game;
