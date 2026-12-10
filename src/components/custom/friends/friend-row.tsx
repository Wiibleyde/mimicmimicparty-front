import AccountAvatar from "@/components/custom/auth/account-avatar";
import { AvatarBadge } from "@/components/ui/avatar";
import type { FriendView } from "@/lib/api/friends";
import { cn } from "@/lib/utils";

const DIMMED_CLASS = "opacity-60";

type FriendRowProps = {
    friend: FriendView;
    subtitle: string;
    online?: boolean;
    dimmed?: boolean;
    children?: React.ReactNode;
};

const FriendRow = ({ friend, subtitle, online, dimmed, children }: FriendRowProps) => (
    <li
        className={cn(
            "flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-3",
        )}
    >
        <span className={cn("flex", dimmed && DIMMED_CLASS)}>
            <AccountAvatar account={friend} size="default">
                {online !== undefined && (
                    <AvatarBadge className={online ? "bg-chart-4" : "bg-muted-foreground"}>
                        <span className="sr-only">{online ? "En ligne" : "Hors ligne"}</span>
                    </AvatarBadge>
                )}
            </AccountAvatar>
        </span>
        <div className={cn("flex min-w-0 flex-1 flex-col", dimmed && DIMMED_CLASS)}>
            <span className="truncate text-base font-bold leading-[1.5]">{friend.pseudo}</span>
            <span className="truncate text-sm leading-[1.45] text-muted-foreground">
                {subtitle}
            </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">{children}</div>
    </li>
);

export default FriendRow;
