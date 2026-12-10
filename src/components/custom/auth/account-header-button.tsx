import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { paths } from "@/lib/paths";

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
            <Badge variant="neutral">{account.pseudo}</Badge>
            <Button variant="neutral" size="sm" onClick={() => logout()}>
                Déconnexion
            </Button>
        </>
    );
};

export default AccountHeaderButton;
