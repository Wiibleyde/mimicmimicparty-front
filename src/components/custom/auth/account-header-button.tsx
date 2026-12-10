import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { paths } from "@/lib/paths";
import AccountAvatar from "./account-avatar";

const AccountHeaderButton = () => {
    const { account, loading, logout } = useAuth();

    if (loading) return null;

    if (!account) {
        return (
            <Button
                variant="neutral"
                size="sm"
                nativeButton={false}
                render={<Link to={paths.login} />}
            >
                Se connecter
            </Button>
        );
    }

    return (
        <>
            <Button variant="neutral" size="sm" onClick={() => logout()}>
                Déconnexion
            </Button>
            <AccountAvatar account={account} />
        </>
    );
};

export default AccountHeaderButton;
