import { Menu } from "@base-ui/react/menu";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useLogout } from "@/hooks/auth/use-logout";
import { canAccessAdmin } from "@/lib/admin/admin-access";
import type { Account } from "@/lib/api/auth";
import { paths } from "@/lib/paths";
import AccountAvatar from "./account-avatar";

const LINKS = [
    { label: "Mon profil", to: paths.profile },
    { label: "Mes amis", to: paths.friends },
    { label: "Mes packs", to: paths.packs },
    { label: "Proposer un son", to: paths.submissions },
    { label: "Boutique", to: paths.shop },
] as const;

const ITEM_CLASS_NAME =
    "flex w-full cursor-pointer items-center rounded-[3px] px-3 py-2.5 text-sm font-bold text-foreground outline-hidden select-none data-highlighted:bg-chart-2";

const AccountMenu = ({ account }: { account: Account }) => {
    const logout = useLogout();
    return (
        <Menu.Root>
            <Menu.Trigger
                aria-label={`Menu du compte de ${account.pseudo}`}
                className="flex items-center gap-2 rounded-base border-2 border-border bg-secondary-background py-1 pr-2 pl-1 font-bold shadow-shadow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
            >
                <AccountAvatar account={account} />
                <span className="max-w-32 truncate text-sm max-sm:hidden">{account.pseudo}</span>
                <ChevronDown className="size-4" aria-hidden />
            </Menu.Trigger>
            <Menu.Portal>
                <Menu.Positioner align="end" sideOffset={8} className="z-50">
                    <Menu.Popup className="w-56 rounded-base border-2 border-border bg-secondary-background p-1 shadow-shadow outline-hidden">
                        {LINKS.map(({ label, to }) => (
                            <Menu.Item
                                key={to}
                                className={ITEM_CLASS_NAME}
                                render={<Link to={to} />}
                            >
                                {label}
                            </Menu.Item>
                        ))}
                        {canAccessAdmin(account) && (
                            <Menu.Item
                                className={ITEM_CLASS_NAME}
                                render={<Link to={paths.admin} />}
                            >
                                Administration
                            </Menu.Item>
                        )}
                        <Menu.Separator className="my-1 h-0.5 bg-border" />
                        <Menu.Item className={ITEM_CLASS_NAME} onClick={() => void logout()}>
                            Se déconnecter
                        </Menu.Item>
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    );
};

export default AccountMenu;
