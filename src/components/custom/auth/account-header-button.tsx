import { Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { useLogout } from "@/hooks/auth/use-logout";
import { paths } from "@/lib/paths";
import AccountAvatar from "./account-avatar";

const AccountHeaderButton = () => {
    const { account, loading } = useAuth();
    const logout = useLogout();
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    if (loading) return null;

    const shopButton = pathname !== paths.shop && (
        <Button variant="neutral" size="sm" nativeButton={false} render={<Link to={paths.shop} />}>
            Boutique
        </Button>
    );

    if (!account) {
        return (
            <>
                {shopButton}
                <Button
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to={paths.login} />}
                >
                    Se connecter
                </Button>
            </>
        );
    }

    return (
        <>
            {shopButton}
            <Button
                variant="neutral"
                size="sm"
                nativeButton={false}
                render={<Link to={paths.friends} />}
            >
                Amis
            </Button>
            {pathname !== paths.packs && (
                <Button
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to={paths.packs} />}
                >
                    Mes packs
                </Button>
            )}
            {pathname !== paths.submissions && (
                <Button
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to={paths.submissions} />}
                >
                    Proposer un son
                </Button>
            )}
            {pathname !== paths.profile && (
                <Button
                    variant="neutral"
                    size="sm"
                    nativeButton={false}
                    render={<Link to={paths.profile} />}
                >
                    Profil
                </Button>
            )}
            <Button variant="neutral" size="sm" onClick={() => void logout()}>
                Déconnexion
            </Button>
            <AccountAvatar account={account} />
        </>
    );
};

export default AccountHeaderButton;
