import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiUrl } from "@/lib/api/url";
import { cn } from "@/lib/utils";

interface PlayerProps {
    name: string;
    score: number;
    color: string;
    avatarUrl?: string | null;
    badge?: React.ReactNode;
    highlighted?: boolean;
    focused?: boolean;
}

const Player = ({
    name,
    score,
    color,
    avatarUrl,
    badge,
    highlighted = false,
    focused = false,
}: PlayerProps) => {
    return (
        <Card
            className={cn(
                "shadow-none! flex flex-col items-center gap-1 rounded-2xl px-1.5 py-2 lg:flex-row lg:justify-between lg:gap-2.5 lg:px-2.5",
                highlighted ? "bg-background" : "bg-secondary-background",
                focused && "border-[3px] border-main",
            )}
        >
            <Avatar className="h-8 w-8 shrink-0 lg:h-9 lg:w-9">
                {avatarUrl && <AvatarImage src={apiUrl(avatarUrl)} alt="" />}
                <AvatarFallback className={cn("text-foreground", color)}>
                    {name.charAt(0).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 text-center whitespace-nowrap lg:text-left">
                <p className="text-sm text-foreground font-medium lg:text-lg lg:font-bold">
                    {name}
                </p>
                <p className="text-foreground font-mono text-xs leading-[1.3] font-bold lg:text-xl lg:leading-[1.2]">
                    {score}
                    <span className="max-lg:hidden"> pts</span>
                </p>
            </div>
            <div className={cn("shrink-0 lg:ml-auto", !badge && "max-lg:hidden")}>
                {badge ?? <Badge className="bg-chart-3">Ecoute</Badge>}
            </div>
        </Card>
    );
};

export default Player;
