import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Account } from "@/lib/api/auth";
import { apiUrl } from "@/lib/api/url";

const AccountAvatar = ({ account }: { account: Account }) => (
    <Avatar size="sm" title={account.pseudo} aria-label={account.pseudo}>
        {account.avatarUrl && <AvatarImage src={apiUrl(account.avatarUrl)} alt="" />}
        <AvatarFallback className="bg-main text-base font-bold text-main-foreground">
            {account.pseudo.charAt(0).toUpperCase()}
        </AvatarFallback>
    </Avatar>
);

export default AccountAvatar;
