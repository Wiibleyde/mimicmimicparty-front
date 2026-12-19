import { useCreatePersonalPack, usePersonalPacks } from "@/hooks/packs/use-personal-packs";
import { PACK_NAME_MAX_LENGTH } from "@/lib/admin/pack-form";
import PackSection from "./pack-section";
import PackTextForm from "./pack-text-form";
import PersonalPackCard from "./personal-pack-card";

const PersonalPacksSection = () => {
    const packs = usePersonalPacks();
    const create = useCreatePersonalPack();

    return (
        <PackSection
            title="Packs créés"
            query={packs}
            emptyMessage="Tu n'as pas encore de pack."
            form={
                <PackTextForm
                    label="Nom du nouveau pack"
                    submitLabel="Créer"
                    maxLength={PACK_NAME_MAX_LENGTH}
                    mutation={create}
                />
            }
        >
            {packs.data?.map((pack) => (
                <PersonalPackCard key={pack.id} pack={pack} />
            ))}
        </PackSection>
    );
};

export default PersonalPacksSection;
