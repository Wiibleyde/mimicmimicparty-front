import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiUrl } from "@/lib/api/url";
import { type PlayerColorId, playerColorClassName } from "@/lib/player-colors";
import { cn } from "@/lib/utils";

const SIZE_CLASSNAMES = {
    sm: "size-9",
    md: "size-10",
} as const;

type PlayerAvatarProps = {
    nickname: string;
    color: PlayerColorId;
    avatarUrl?: string | null;
    size?: keyof typeof SIZE_CLASSNAMES;
    /** Le joueur parle dans le chat vocal. */
    speaking?: boolean;
};

const PlayerAvatar = ({
    nickname,
    color,
    avatarUrl,
    size = "md",
    speaking = false,
}: PlayerAvatarProps) => (
    <Avatar
        className={cn(
            "border-2 border-border outline-0",
            SIZE_CLASSNAMES[size],
            speaking && "outline-3 outline-offset-2 outline-chart-4 motion-safe:animate-pulse",
        )}
    >
        {avatarUrl && <AvatarImage src={apiUrl(avatarUrl)} alt="" />}
        <AvatarFallback
            className={cn("font-bold text-base text-foreground", playerColorClassName(color))}
        >
            {nickname.charAt(0).toUpperCase()}
        </AvatarFallback>
    </Avatar>
);

export default PlayerAvatar;
