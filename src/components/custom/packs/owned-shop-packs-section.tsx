import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useOwnedShopPacks } from "@/hooks/packs/use-shop-packs";
import { soundCountLabel } from "@/lib/packs/sound-count";
import { paths } from "@/lib/paths";
import PackSection from "./pack-section";
import PackSoundRow from "./pack-sound-row";

const OwnedShopPacksSection = () => {
    const packs = useOwnedShopPacks();

    return (
        <PackSection
            title="Packs de la boutique"
            query={packs}
            emptyMessage="Tu n'as encore obtenu aucun pack de la boutique."
            form={
                <Button
                    size="sm"
                    variant="neutral"
                    className="self-start"
                    nativeButton={false}
                    render={<Link to={paths.shop} />}
                >
                    Aller à la boutique
                </Button>
            }
        >
            {packs.data?.map((pack) => (
                <PackSoundRow
                    key={pack.id}
                    name={`${pack.name} (${soundCountLabel(pack.soundCount)})`}
                    playbackUrl={pack.previewUrl}
                />
            ))}
        </PackSection>
    );
};

export default OwnedShopPacksSection;
