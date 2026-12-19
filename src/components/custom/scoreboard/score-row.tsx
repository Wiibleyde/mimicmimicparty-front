import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
}: PlayerProps) => (
    <div
        className={cn(
            "flex items-center gap-2.5 rounded-base border-2 border-border px-2.5 py-2",
            highlighted ? "bg-background" : "bg-secondary-background",
            focused && "bg-chart-2",
        )}
    >
        <Avatar className="size-8 shrink-0 border-2 border-border outline-0 lg:size-9">
            {avatarUrl && <AvatarImage src={apiUrl(avatarUrl)} alt="" />}
            <AvatarFallback className={cn("font-bold text-foreground", color)}>
                {name.charAt(0).toUpperCase()}
            </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground max-lg:max-w-28 lg:text-base">
                {name}
            </p>
            <p className="font-mono text-xs font-bold whitespace-nowrap text-muted-foreground lg:text-sm">
                {score} pts
            </p>
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
    </div>
);

export default Player;
