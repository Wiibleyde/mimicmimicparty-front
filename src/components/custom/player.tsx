import { cn } from "@/lib/cn";
import { Avatar } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";

interface PlayerProps {
    name: string;
    score: number;
    color: string;
    badge?: React.ReactNode;
    highlighted?: boolean;
}

const Player = ({
    name,
    score,
    color,
    badge = <Badge className="bg-chart-3">Ecoute</Badge>,
    highlighted = false,
}: PlayerProps) => {
    return (
        <Card
            className={cn(
                "shadow-none! flex flex-col items-center gap-1 rounded-2xl px-1.5 py-2 lg:flex-row lg:justify-between lg:gap-(--card-spacing) lg:px-2.5",
                highlighted && "bg-background",
            )}
        >
            <Avatar className={`h-8 w-8 lg:h-9 lg:w-9 ${color} flex items-center justify-center`}>
                {name.charAt(0).toUpperCase()}
            </Avatar>
            <div className="text-center lg:ml-2 lg:text-left">
                <p className="text-sm text-foreground font-medium lg:text-lg lg:font-bold">
                    {name}
                </p>
                <p className="text-foreground font-mono text-xs leading-[1.3] font-bold lg:text-xl lg:leading-[1.2]">
                    {score}
                    <span className="max-lg:hidden"> pts</span>
                </p>
            </div>
            <div className="ml-auto max-lg:hidden">{badge}</div>
        </Card>
    );
};

export default Player;
