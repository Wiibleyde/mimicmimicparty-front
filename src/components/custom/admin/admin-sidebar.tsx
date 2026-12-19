import { Link } from "@tanstack/react-router";
import AccountAvatar from "@/components/custom/auth/account-avatar";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/auth/use-logout";
import { roleLabel } from "@/lib/admin/admin-access";
import { adminNavItems } from "@/lib/admin/admin-nav";
import type { Account } from "@/lib/api/auth";
import AdminLogo from "./admin-logo";

const AdminSidebar = ({ account }: { account: Account }) => {
    const logout = useLogout();

    return (
        <aside className="flex w-full shrink-0 flex-col gap-6 border-b-2 border-border bg-secondary-background p-5 md:h-full md:w-60 md:overflow-y-auto md:border-r-2 md:border-b-0">
            <AdminLogo />
            <nav aria-label="Navigation admin" className="flex flex-1 flex-col gap-2">
                {adminNavItems(account.role).map((item) => (
                    <Link
                        key={item.to}
                        to={item.to}
                        activeOptions={{ exact: true }}
                        className="rounded-base border-2 border-transparent px-3 py-2 text-sm font-bold [&.active]:border-border [&.active]:bg-main [&.active]:text-main-foreground"
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
            <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                    <AccountAvatar account={account} />
                    <div className="flex min-w-0 flex-1 flex-col text-sm">
                        <span className="truncate font-bold">{account.pseudo}</span>
                        <span className="truncate text-muted-foreground">
                            {roleLabel(account.role)}
                        </span>
                    </div>
                </div>
                <Button
                    variant="neutral"
                    size="sm"
                    className="w-full"
                    onClick={() => void logout()}
                >
                    Se déconnecter
                </Button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
