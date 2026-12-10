import { useId, useState } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PACK_SOUNDS_MAX } from "@/lib/admin/pack-form";
import { searchSounds } from "@/lib/admin/pack-sounds";
import type { AdminSound } from "@/lib/api/admin-sounds";

const MAX_RESULTS = 8;

type AdminPackSoundPickerProps = {
    catalogue: readonly AdminSound[];
    catalogueReady: boolean;
    excludedIds: readonly string[];
    onAdd: (soundId: string) => void;
};

const AdminPackSoundPicker = ({
    catalogue,
    catalogueReady,
    excludedIds,
    onAdd,
}: AdminPackSoundPickerProps) => {
    const searchId = useId();
    const [query, setQuery] = useState("");
    const results = searchSounds(catalogue, query, excludedIds);
    const full = excludedIds.length >= PACK_SOUNDS_MAX;

    return (
        <section aria-label="Ajouter des sons" className="flex flex-col gap-2">
            <Label htmlFor={searchId} className={adminLabelClassName}>
                Ajouter un son
            </Label>
            <Input
                id={searchId}
                type="search"
                value={query}
                placeholder="Rechercher par nom ou alias"
                onChange={(event) => setQuery(event.target.value)}
            />
            <ul className="flex flex-col gap-1">
                {results.slice(0, MAX_RESULTS).map((sound) => (
                    <li
                        key={sound.id}
                        className="flex items-center gap-2 rounded-base border-2 border-border bg-background px-3 py-1"
                    >
                        <span className="min-w-0 flex-1 truncate">{sound.name}</span>
                        <Button
                            size="xs"
                            aria-label={`Ajouter ${sound.name}`}
                            disabled={full}
                            onClick={() => onAdd(sound.id)}
                        >
                            Ajouter
                        </Button>
                    </li>
                ))}
            </ul>
            {!catalogueReady && <p className="text-sm text-muted-foreground">Chargement...</p>}
            {catalogueReady && results.length === 0 && (
                <p className="text-sm text-muted-foreground">Aucun son trouvé.</p>
            )}
            {full && (
                <p className="text-sm text-muted-foreground">
                    Limite de {PACK_SOUNDS_MAX} sons atteinte.
                </p>
            )}
            {results.length > MAX_RESULTS && (
                <p className="text-sm text-muted-foreground">
                    {results.length - MAX_RESULTS} autres résultats : affinez la recherche.
                </p>
            )}
        </section>
    );
};

export default AdminPackSoundPicker;
