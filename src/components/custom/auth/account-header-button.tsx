import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { paths } from "@/lib/paths";
import AccountMenu from "./account-menu";

const AccountHeaderButton = () => {
    const { account, loading } = useAuth();

    if (loading) return null;
    if (account) return <AccountMenu account={account} />;

    return (
        <Button variant="neutral" size="sm" nativeButton={false} render={<Link to={paths.login} />}>
            Se connecter
        </Button>
    );
};

export default AccountHeaderButton;
