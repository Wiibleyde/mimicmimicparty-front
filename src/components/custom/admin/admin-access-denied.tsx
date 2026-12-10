import { Link } from "@tanstack/react-router";
import CenteredPage from "@/components/custom/centered-page";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/auth/use-logout";
import { ADMIN_FORBIDDEN_MESSAGE } from "@/lib/admin/admin-access";

const AdminAccessDenied = () => {
    const logout = useLogout();

    return (
        <CenteredPage>
            <PageTitle>Accès refusé</PageTitle>
            <p className="text-muted-foreground">{ADMIN_FORBIDDEN_MESSAGE}</p>
            <Button nativeButton={false} render={<Link to="/" />}>
                Retour au jeu
            </Button>
            <Button variant="neutral" onClick={() => void logout()}>
                Changer de compte
            </Button>
        </CenteredPage>
    );
};

export default AdminAccessDenied;
