import { Link } from "@tanstack/react-router";
import AccountAvatar from "@/components/custom/auth/account-avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { roleLabel } from "@/lib/admin/admin-access";
import { ADMIN_NAV_ITEMS } from "@/lib/admin/admin-nav";
import type { Account } from "@/lib/api/auth";
import AdminLogo from "./admin-logo";

const AdminSidebar = ({ account }: { account: Account }) => {
    const { logout } = useAuth();

    return (
        <aside className="flex w-full shrink-0 flex-col gap-6 border-b-2 border-border bg-secondary-background p-5 md:min-h-screen md:w-60 md:border-r-2 md:border-b-0">
            <AdminLogo />
            <nav aria-label="Navigation admin" className="flex flex-1 flex-col gap-2">
                {ADMIN_NAV_ITEMS.map((item) => (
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
            <div className="flex items-center gap-3">
                <AccountAvatar account={account} />
                <div className="flex min-w-0 flex-1 flex-col text-sm">
                    <span className="truncate font-bold">{account.pseudo}</span>
                    <span className="text-muted-foreground">{roleLabel(account.role)}</span>
                </div>
                <Button variant="neutral" size="sm" onClick={() => void logout()}>
                    Quitter
                </Button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
