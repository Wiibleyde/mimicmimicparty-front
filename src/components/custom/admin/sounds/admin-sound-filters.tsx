import AdminSelect from "@/components/custom/admin/admin-select";
import AdminToggleButtons from "@/components/custom/admin/admin-toggle-buttons";
import { SOUND_STATES, type SoundFilters, STATE_LABELS } from "@/lib/admin/sound-filter";
import type { AdminPackRef } from "@/lib/api/admin-sounds";

type AdminSoundFiltersProps = {
    value: SoundFilters;
    categories: readonly string[];
    packs: readonly AdminPackRef[];
    onChange: (filters: SoundFilters) => void;
};

const AdminSoundFilters = ({ value, categories, packs, onChange }: AdminSoundFiltersProps) => (
    <fieldset aria-label="Filtrer les sons" className="flex flex-wrap items-center gap-2">
        <AdminToggleButtons
            values={SOUND_STATES}
            labels={STATE_LABELS}
            value={value.state}
            onChange={(state) => onChange({ ...value, state })}
        />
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
