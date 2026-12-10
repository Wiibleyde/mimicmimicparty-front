import type { AdminSound } from "@/lib/api/admin-sounds";

export type SoundFilter = "all" | "active" | "inactive";

export const SOUND_FILTERS: readonly SoundFilter[] = ["all", "active", "inactive"];

const FILTER_LABELS: Record<SoundFilter, string> = {
    all: "Tous",
    active: "Actifs",
    inactive: "Désactivés",
};

const MATCHERS: Record<SoundFilter, (sound: AdminSound) => boolean> = {
    all: () => true,
    active: (sound) => sound.active,
    inactive: (sound) => !sound.active,
};

export const filterSounds = (sounds: readonly AdminSound[], filter: SoundFilter) =>
    sounds.filter(MATCHERS[filter]);

export const filterLabel = (filter: SoundFilter, sounds: readonly AdminSound[]) =>
    `${FILTER_LABELS[filter]} · ${filterSounds(sounds, filter).length}`;
