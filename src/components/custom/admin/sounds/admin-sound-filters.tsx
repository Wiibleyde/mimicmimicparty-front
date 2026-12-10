import AdminSelect from "@/components/custom/admin/admin-select";
import { Button } from "@/components/ui/button";
import {
    SOUND_STATES,
    type SoundFilters,
    type SoundState,
    STATE_LABELS,
} from "@/lib/admin/sound-filter";
import type { AdminPackRef } from "@/lib/api/admin-sounds";

type AdminSoundFiltersProps = {
    value: SoundFilters;
    categories: readonly string[];
    packs: readonly AdminPackRef[];
    onChange: (filters: SoundFilters) => void;
};

const AdminSoundFilters = ({ value, categories, packs, onChange }: AdminSoundFiltersProps) => (
    <fieldset aria-label="Filtrer les sons" className="flex flex-wrap items-center gap-2">
        {SOUND_STATES.map((state: SoundState) => (
            <Button
                key={state}
                size="xs"
                variant={state === value.state ? "default" : "neutral"}
                aria-pressed={state === value.state}
                onClick={() => onChange({ ...value, state })}
            >
                {STATE_LABELS[state]}
            </Button>
        ))}
        <AdminSelect
            label="Catégorie"
            allLabel="Toutes"
            value={value.category}
            options={categories.map((category) => ({ value: category, label: category }))}
            onChange={(category) => onChange({ ...value, category })}
        />
        <AdminSelect
            label="Pack"
            allLabel="Tous"
            value={value.packId}
            options={packs.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(packId) => onChange({ ...value, packId })}
        />
    </fieldset>
);

export default AdminSoundFilters;
