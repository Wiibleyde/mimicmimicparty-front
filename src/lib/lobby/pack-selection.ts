import type { PublicPack } from "@/lib/api/packs";

export const MAX_GAME_PACKS = 20;

export const isPackPlayable = (pack: PublicPack) =>
    pack.accessType === "FREE" && pack.soundCount > 0;

export function togglePack(selected: readonly string[], packId: string): string[] {
    if (selected.includes(packId)) return selected.filter((id) => id !== packId);
    return selected.length >= MAX_GAME_PACKS ? [...selected] : [...selected, packId];
}

export const selectedPackNames = (packs: readonly PublicPack[], selectedIds: readonly string[]) =>
    packs.filter((pack) => selectedIds.includes(pack.id)).map((pack) => pack.name);

export const packsLabel = (count: number) => `${count} pack${count > 1 ? "s" : ""}`;
