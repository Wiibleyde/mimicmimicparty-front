import type { SoundQuery } from "@/lib/api/admin-sounds";

export type SoundState = "all" | "active" | "inactive";

export type SoundFilters = { state: SoundState; category: string; packId: string };

export const NO_FILTERS: SoundFilters = { state: "all", category: "", packId: "" };

export const SOUND_STATES: readonly SoundState[] = ["all", "active", "inactive"];

export const STATE_LABELS: Record<SoundState, string> = {
    all: "Tous",
    active: "Actifs",
    inactive: "Désactivés",
};

const ACTIVE_BY_STATE: Record<SoundState, boolean | undefined> = {
    all: undefined,
    active: true,
    inactive: false,
};

export const soundQuery = (
    { state, category, packId }: SoundFilters,
    page: number,
): SoundQuery => ({
    page,
    active: ACTIVE_BY_STATE[state],
    category: category || undefined,
    packId: packId || undefined,
});

export const pageCount = ({ total, pageSize }: { total: number; pageSize: number }) =>
    Math.max(1, Math.ceil(total / pageSize));
