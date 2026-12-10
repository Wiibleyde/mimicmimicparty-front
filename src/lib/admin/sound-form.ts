import type { AdminSound, SoundPatch } from "@/lib/api/admin-sounds";

export type SoundFormValues = {
    name: string;
    aliases: string;
    category: string;
};

export const parseAliases = (value: string) => [
    ...new Set(
        value
            .split(",")
            .map((alias) => alias.trim())
            .filter(Boolean),
    ),
];

export const soundFormValues = (sound: AdminSound): SoundFormValues => ({
    name: sound.name,
    aliases: sound.aliases.join(", "),
    category: sound.category ?? "",
});

export function soundPatch(sound: AdminSound, values: SoundFormValues): SoundPatch {
    const patch: SoundPatch = {};
    const name = values.name.trim();
    const aliases = parseAliases(values.aliases);
    const category = values.category.trim() || null;
    if (name !== sound.name) patch.name = name;
    if (aliases.join("\n") !== sound.aliases.join("\n")) patch.aliases = aliases;
    if (category !== sound.category) patch.category = category;
    return patch;
}

const MS_PER_SECOND = 1000;

export const soundDurationLabel = (sound: AdminSound) =>
    `${(sound.durationMs / MS_PER_SECOND).toFixed(1).replace(".", ",")} s`;
