import { Link } from "@tanstack/react-router";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import PageLayout from "@/components/custom/page-layout";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { paths } from "@/lib/paths";
import OwnedShopPacksSection from "./owned-shop-packs-section";
import PersonalPacksSection from "./personal-packs-section";
import PersonalSoundsSection from "./personal-sounds-section";
import SharedPacksSection from "./shared-packs-section";

const PacksPage = () => {
    const { account, loading } = useAuth();

    return (
        <PageLayout
            className="flex w-full max-w-3xl flex-col gap-8"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <PageTitle>Mes packs</PageTitle>
            {!loading && !account && (
                <div className="flex flex-col items-start gap-4">
                    <p>Connecte-toi pour créer tes packs de sons et les partager.</p>
                    <Button nativeButton={false} render={<Link to={paths.login} />}>
                        Se connecter
                    </Button>
                </div>
            )}
            {account && (
                <>
                    <PersonalPacksSection />
                    <SharedPacksSection />
                    <OwnedShopPacksSection />
                    <PersonalSoundsSection />
                </>
            )}
        </PageLayout>
    );
};

export default PacksPage;
