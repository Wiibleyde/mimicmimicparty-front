import { Button } from "@/components/ui/button";
import {
    useJoinSharedPack,
    useLeaveSharedPack,
    useSharedPacks,
} from "@/hooks/packs/use-shared-packs";
import { SHARE_CODE_INPUT_MAX_LENGTH } from "@/lib/packs/share-code";
import { soundCountLabel } from "@/lib/packs/sound-count";
import PackSection from "./pack-section";
import PackSoundRow from "./pack-sound-row";
import PackTextForm from "./pack-text-form";

const SharedPacksSection = () => {
    const packs = useSharedPacks();
    const join = useJoinSharedPack();
    const leave = useLeaveSharedPack();

    return (
        <PackSection
            title="Packs partagés avec moi"
            query={packs}
            emptyMessage="Aucun pack partagé avec toi."
            form={
                <PackTextForm
                    label="Code de partage"
                    submitLabel="Rejoindre"
                    maxLength={SHARE_CODE_INPUT_MAX_LENGTH}
                    mutation={join}
                />
            }
        >
            {packs.data?.map((pack) => (
                <PackSoundRow
                    key={pack.id}
                    name={`${pack.name} - ${pack.owner.pseudo} (${soundCountLabel(pack.soundCount)})`}
                    playbackUrl={pack.previewUrl}
                >
                    <Button
                        size="xs"
                        variant="neutral"
                        aria-label={`Retirer ${pack.name} de ${pack.owner.pseudo}`}
                        disabled={leave.isPending}
                        onClick={() => leave.mutate(pack.id)}
                    >
                        Retirer
                    </Button>
                </PackSoundRow>
            ))}
        </PackSection>
    );
};

export default SharedPacksSection;
