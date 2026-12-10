import { Button } from "@/components/ui/button";
import { filterLabel, SOUND_FILTERS, type SoundFilter } from "@/lib/admin/sound-filter";
import type { AdminSound } from "@/lib/api/admin-sounds";

type AdminSoundFiltersProps = {
    sounds: readonly AdminSound[];
    value: SoundFilter;
    onChange: (filter: SoundFilter) => void;
};

const AdminSoundFilters = ({ sounds, value, onChange }: AdminSoundFiltersProps) => (
    <fieldset aria-label="Filtrer les sons" className="flex flex-wrap gap-2">
        {SOUND_FILTERS.map((filter) => (
            <Button
                key={filter}
                size="xs"
                variant={filter === value ? "default" : "neutral"}
                aria-pressed={filter === value}
                onClick={() => onChange(filter)}
            >
                {filterLabel(filter, sounds)}
            </Button>
        ))}
    </fieldset>
);

export default AdminSoundFilters;
