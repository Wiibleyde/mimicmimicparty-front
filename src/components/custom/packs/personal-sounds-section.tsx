import ConfirmButton from "@/components/custom/confirm-button";
import { useDeletePersonalSound, usePersonalSounds } from "@/hooks/packs/use-personal-sounds";
import PackSection from "./pack-section";
import PackSoundRow from "./pack-sound-row";

const PersonalSoundsSection = () => {
    const sounds = usePersonalSounds();
    const remove = useDeletePersonalSound();

    return (
        <PackSection
            title="Mes sons"
            query={sounds}
            emptyMessage="Aucun son envoyé. Modifie un pack pour lui en ajouter."
        >
            {sounds.data?.map((sound) => (
                <PackSoundRow key={sound.id} name={sound.name} playbackUrl={sound.playbackUrl}>
                    <ConfirmButton
                        label="Supprimer"
                        target={`${sound.name} de tous mes packs`}
                        disabled={remove.isPending}
                        onConfirm={() => remove.mutate(sound.id)}
                    />
                </PackSoundRow>
            ))}
        </PackSection>
    );
};

export default PersonalSoundsSection;
