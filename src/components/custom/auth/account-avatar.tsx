import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Account } from "@/lib/api/auth";
import { apiUrl } from "@/lib/api/url";

type AccountAvatarProps = {
    account: Pick<Account, "pseudo" | "avatarUrl">;
    size?: "sm" | "default" | "lg";
    className?: string;
    children?: React.ReactNode;
};

const AccountAvatar = ({ account, size = "sm", className, children }: AccountAvatarProps) => (
    <Avatar size={size} className={className} title={account.pseudo} aria-label={account.pseudo}>
        {account.avatarUrl && <AvatarImage src={apiUrl(account.avatarUrl)} alt="" />}
        <AvatarFallback className="bg-main text-base font-bold text-main-foreground">
            {account.pseudo.charAt(0).toUpperCase()}
        </AvatarFallback>
        {children}
    </Avatar>
);

export default AccountAvatar;
