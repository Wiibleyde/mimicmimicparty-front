type SearchableSound = { id: string; name: string; aliases?: readonly string[] };

export function moveSound(ids: readonly string[], index: number, offset: -1 | 1): string[] {
    const target = index + offset;
    const next = [...ids];
    if (target < 0 || target >= next.length) return next;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
}

export const removeSound = (ids: readonly string[], soundId: string) =>
    ids.filter((id) => id !== soundId);

export const addSound = (ids: readonly string[], soundId: string) =>
    ids.includes(soundId) ? [...ids] : [...ids, soundId];

const normalize = (text: string) =>
    text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();

export function searchSounds<Sound extends SearchableSound>(
    sounds: readonly Sound[],
    query: string,
    excludedIds: readonly string[],
): Sound[] {
    const needle = normalize(query.trim());
    return sounds.filter(
        (sound) =>
            !excludedIds.includes(sound.id) &&
            [sound.name, ...(sound.aliases ?? [])].some((text) => normalize(text).includes(needle)),
    );
}
