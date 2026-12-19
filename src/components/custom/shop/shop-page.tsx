import { Link } from "@tanstack/react-router";
import AccountHeaderButton from "@/components/custom/auth/account-header-button";
import PackSection from "@/components/custom/packs/pack-section";
import PageLayout from "@/components/custom/page-layout";
import PageTitle from "@/components/custom/page-title";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/use-auth";
import { useObtainShopPack, useShopPacks } from "@/hooks/packs/use-shop-packs";
import { paths } from "@/lib/paths";
import ShopPackCard from "./shop-pack-card";

const ShopPage = () => {
    const { account, loading } = useAuth();
    const packs = useShopPacks(account?.id ?? null);
    const obtain = useObtainShopPack();

    return (
        <PageLayout
            className="flex w-full max-w-3xl flex-col gap-8"
            headerButtons={[<AccountHeaderButton key="account" />]}
        >
            <PageTitle>Boutique</PageTitle>
            <p>
                Les packs de la boutique sont gratuits : obtiens-les avec ton compte, puis
                choisis-les dans le lobby.
            </p>
            {!loading && !account && (
                <div className="flex flex-col items-start gap-4">
                    <p>Connecte-toi pour obtenir des packs.</p>
                    <Button nativeButton={false} render={<Link to={paths.login} />}>
                        Se connecter
                    </Button>
                </div>
            )}
            <PackSection
                title="Packs disponibles"
                query={packs}
                emptyMessage="La boutique est vide pour le moment."
            >
                {packs.data?.map((pack) => (
                    <ShopPackCard
                        key={pack.id}
                        pack={pack}
                        canObtain={account !== null}
                        obtaining={obtain.isPending && obtain.variables === pack.id}
                        onObtain={() => obtain.mutate(pack.id)}
                    />
                ))}
            </PackSection>
        </PageLayout>
    );
};

export default ShopPage;
