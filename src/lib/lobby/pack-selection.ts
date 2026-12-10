import type { PublicPack } from "@/lib/api/packs";

export const MAX_GAME_PACKS = 20;

export const isPackPlayable = (pack: PublicPack) =>
    pack.accessType === "FREE" && pack.soundCount > 0;

export function defaultPackSelection(packs: readonly PublicPack[]): string[] {
    return packs
        .filter(isPackPlayable)
        .slice(0, MAX_GAME_PACKS)
        .map((pack) => pack.id);
}

export function togglePack(selected: readonly string[], packId: string): string[] {
    if (selected.includes(packId)) return selected.filter((id) => id !== packId);
    return selected.length >= MAX_GAME_PACKS ? [...selected] : [...selected, packId];
}

export const packsLabel = (count: number) => `${count} pack${count > 1 ? "s" : ""}`;
