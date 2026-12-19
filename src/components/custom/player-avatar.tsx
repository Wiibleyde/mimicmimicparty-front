import { type PlayerColorId, playerColorClassName } from "@/lib/player-colors";
import { cn } from "@/lib/utils";

const SIZE_CLASSNAMES = {
    sm: "size-9",
    md: "size-10",
} as const;

type PlayerAvatarProps = {
    nickname: string;
    color: PlayerColorId;
    size?: keyof typeof SIZE_CLASSNAMES;
    /** Le joueur parle dans le chat vocal. */
    speaking?: boolean;
};

const PlayerAvatar = ({ nickname, color, size = "md", speaking = false }: PlayerAvatarProps) => (
    <div
        className={cn(
            "flex shrink-0 items-center justify-center rounded-full border-2 border-border font-bold text-base text-foreground",
            SIZE_CLASSNAMES[size],
            playerColorClassName(color),
            speaking && "outline-3 outline-offset-2 outline-chart-4 motion-safe:animate-pulse",
        )}
    >
        {nickname.charAt(0).toUpperCase()}
    </div>
);

export default PlayerAvatar;
