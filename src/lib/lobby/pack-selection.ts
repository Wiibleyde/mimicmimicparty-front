import type { PublicPack } from "@/lib/api/packs";
import type { PersonalPack, SharedPack } from "@/lib/api/personal-packs";

export type LobbyPack = Omit<PublicPack, "previewUrl"> & {
    previewUrl: string | null;
    ownerLabel?: string;
    owned?: boolean;
};

export const MAX_GAME_PACKS = 20;

export const isPackPlayable = (pack: LobbyPack) =>
    (pack.accessType === "FREE" || pack.owned === true) && pack.soundCount > 0;

export function togglePack(selected: readonly string[], packId: string): string[] {
    if (selected.includes(packId)) return selected.filter((id) => id !== packId);
    return selected.length >= MAX_GAME_PACKS ? [...selected] : [...selected, packId];
}

export const ownLobbyPack = (pack: PersonalPack): LobbyPack => ({
    id: pack.id,
    name: pack.name,
    accessType: "FREE",
    soundCount: pack.activeSoundCount,
    coverUrl: null,
    previewUrl: pack.previewUrl,
    ownerLabel: "Ton pack",
});

export const sharedLobbyPack = ({ owner, ...pack }: SharedPack): LobbyPack => ({
    ...pack,
    accessType: "FREE",
    coverUrl: null,
    ownerLabel: `Pack de ${owner.pseudo}`,
});

export const unknownPackIds = (packs: readonly LobbyPack[], selectedIds: readonly string[]) =>
    selectedIds.filter((id) => !packs.some((pack) => pack.id === id));

export const packsLabel = (count: number) => `${count} pack${count > 1 ? "s" : ""}`;
