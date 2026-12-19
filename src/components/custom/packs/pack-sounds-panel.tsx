import { Button } from "@/components/ui/button";
import type { PersonalPackActions } from "@/hooks/packs/use-personal-packs";
import { useSoundCatalogue } from "@/hooks/packs/use-personal-sounds";
import type { PersonalPack } from "@/lib/api/personal-packs";
import { addSound, removeSound } from "@/lib/packs/pack-sounds";
import { PERSONAL_PACK_SOUNDS_MAX } from "@/lib/packs/sound-count";
import PackSoundPicker from "./pack-sound-picker";
import PackSoundRow from "./pack-sound-row";
import PersonalSoundForm from "./personal-sound-form";

type PackSoundsPanelProps = {
    pack: PersonalPack;
    changeSounds: PersonalPackActions["changeSounds"];
};

const PackSoundsPanel = ({ pack, changeSounds }: PackSoundsPanelProps) => {
    const catalogue = useSoundCatalogue();
    const missingName = catalogue.pending ? "Chargement..." : "Son indisponible";
    const add = (soundId: string) => changeSounds.mutate((ids) => addSound(ids, soundId));

    return (
        <>
            <section aria-label="Sons du pack" className="flex flex-col gap-2">
                <h3 className="font-bold">Sons du pack</h3>
                {pack.soundIds.length === 0 && (
                    <p className="text-sm text-muted-foreground">Aucun son dans ce pack.</p>
                )}
                <ul className="flex flex-col gap-1.5">
                    {pack.soundIds.map((soundId) => {
                        const sound = catalogue.sounds.find(({ id }) => id === soundId);
                        const name = sound?.name ?? missingName;
                        return (
                            <PackSoundRow
                                key={soundId}
                                name={name}
                                playbackUrl={sound?.playbackUrl ?? null}
                            >
                                <Button
                                    size="xs"
                                    variant="neutral"
                                    aria-label={`Retirer ${name} du pack`}
                                    disabled={changeSounds.isPending}
                                    onClick={() =>
                                        changeSounds.mutate((ids) => removeSound(ids, soundId))
                                    }
                                >
                                    Retirer
                                </Button>
                            </PackSoundRow>
                        );
                    })}
                </ul>
            </section>
            {pack.soundIds.length >= PERSONAL_PACK_SOUNDS_MAX ? (
                <p className="text-sm text-muted-foreground">
                    Limite de {PERSONAL_PACK_SOUNDS_MAX} sons atteinte.
                </p>
            ) : (
                <>
                    <PackSoundPicker
                        catalogue={catalogue}
                        excludedIds={pack.soundIds}
                        disabled={changeSounds.isPending}
                        onAdd={add}
                    />
                    <PersonalSoundForm onUploaded={add} />
                </>
            )}
        </>
    );
};

export default PackSoundsPanel;
