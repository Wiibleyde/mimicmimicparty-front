import { type PlayerColorId, playerColorClassName } from "@/components/custom/color-picker";
import { cn } from "@/lib/utils";

const SIZE_CLASSNAMES = {
    sm: "size-9",
    md: "size-10",
} as const;

type PlayerAvatarProps = {
    nickname: string;
    color: PlayerColorId;
    size?: keyof typeof SIZE_CLASSNAMES;
};

const PlayerAvatar = ({ nickname, color, size = "md" }: PlayerAvatarProps) => (
    <div
        className={cn(
            "flex shrink-0 items-center justify-center rounded-full border-2 border-border font-bold text-base text-foreground",
            SIZE_CLASSNAMES[size],
            playerColorClassName(color),
        )}
    >
        {nickname.charAt(0).toUpperCase()}
    </div>
);

export default PlayerAvatar;
