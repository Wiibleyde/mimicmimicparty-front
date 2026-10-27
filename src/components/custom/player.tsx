import { Avatar } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";

interface PlayerProps {
    name: string;
    score: number;
    color: string;
}

const Player = ({
    name,
    score,
    color
}: PlayerProps) => {
    return (
        <Card className="shadow-none! px-2.5 py-2 flex flex-row items-center justify-between rounded-2xl">
            <Avatar className={`w-9 h-9 ${color} flex items-center justify-center`}>
                {name.charAt(0).toUpperCase()}
            </Avatar>
            <div className="ml-2">
                <p className="text-lg text-foreground font-bold">{name}</p>
                <p className="text-foreground font-mono text-xl leading-[1.2] font-bold">Score: {score}</p>
            </div>
            <Badge className="ml-auto bg-chart-3">
                Ecoute
            </Badge>

        </Card>
    )
}

export default Player