import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { useAuth } from "@/hooks/auth/use-auth";
import { mapAuthError } from "@/lib/auth/auth-errors";
import { paths } from "@/lib/paths";
import AccountAvatar from "./account-avatar";

const LOGOUT_ERROR_TOAST_MS = 4000;

const AccountHeaderButton = () => {
    const { account, loading, logout } = useAuth();
    const { add: addToast } = useToastManager();

    const handleLogout = () =>
        logout().catch((error) =>
            addToast({
                title: "Déconnexion impossible",
                description: mapAuthError(error).banner,
                timeout: LOGOUT_ERROR_TOAST_MS,
            }),
        );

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
            <Button variant="neutral" size="sm" onClick={handleLogout}>
                Déconnexion
            </Button>
            <AccountAvatar account={account} />
        </>
    );
};

export default AccountHeaderButton;
