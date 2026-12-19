import { useState } from "react";
import TextField from "@/components/custom/text-field";
import { Button } from "@/components/ui/button";
import type { SoundCatalogue } from "@/hooks/packs/use-personal-sounds";
import { searchSounds } from "@/lib/packs/pack-sounds";
import PackSoundRow from "./pack-sound-row";

const MAX_RESULTS = 8;

type PackSoundPickerProps = {
    catalogue: SoundCatalogue;
    excludedIds: readonly string[];
    disabled: boolean;
    onAdd: (soundId: string) => void;
};

const PackSoundPicker = ({ catalogue, excludedIds, disabled, onAdd }: PackSoundPickerProps) => {
    const [query, setQuery] = useState("");
    const results = searchSounds(catalogue.sounds, query, excludedIds);
    const hiddenCount = results.length - MAX_RESULTS;

    return (
        <section aria-label="Ajouter un son existant" className="flex flex-col gap-2">
            <TextField
                label="Chercher dans mes sons et la bibliothèque"
                value={query}
                onChange={setQuery}
            />
            {catalogue.error && (
                <p role="alert" className="text-sm text-red-600">
                    {catalogue.error.message}
                </p>
            )}
            <ul className="flex flex-col gap-1.5">
                {results.slice(0, MAX_RESULTS).map((sound) => (
                    <PackSoundRow key={sound.id} name={sound.name} playbackUrl={sound.playbackUrl}>
                        <Button
                            size="xs"
                            aria-label={`Ajouter ${sound.name} au pack`}
                            disabled={disabled}
                            onClick={() => onAdd(sound.id)}
                        >
                            Ajouter
                        </Button>
                    </PackSoundRow>
                ))}
            </ul>
            <p role="status" className="text-sm text-muted-foreground">
                {catalogue.pending && "Chargement..."}
                {!catalogue.pending &&
                    !catalogue.error &&
                    results.length === 0 &&
                    "Aucun son trouvé."}
                {hiddenCount > 0 && `${hiddenCount} autre(s) résultat(s) : affine la recherche.`}
            </p>
        </section>
    );
};

export default PackSoundPicker;
