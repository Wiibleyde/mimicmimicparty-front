import type { AdminPack, PackAccess, PackPatch } from "@/lib/api/admin-packs";

export type PackDraft = {
    name: string;
    accessType: PackAccess;
    published: boolean;
    soundIds: string[];
};

export const PACK_ACCESS_LABELS: Record<PackAccess, string> = {
    FREE: "Gratuit",
    SHOP: "Boutique",
};

export const PACK_ACCESS_OPTIONS: readonly PackAccess[] = ["FREE", "SHOP"];

export const packDraft = ({ name, accessType, published, soundIds }: AdminPack): PackDraft => ({
    name,
    accessType,
    published,
    soundIds: [...soundIds],
});

export function packPatch(pack: AdminPack, draft: PackDraft): PackPatch {
    const patch: PackPatch = {};
    const name = draft.name.trim();
    if (name !== pack.name) patch.name = name;
    if (draft.accessType !== pack.accessType) patch.accessType = draft.accessType;
    if (draft.published !== pack.published) patch.published = draft.published;
    return patch;
}

export const soundsChanged = (pack: AdminPack, draft: PackDraft) =>
    draft.soundIds.length !== pack.soundIds.length ||
    draft.soundIds.some((id, index) => id !== pack.soundIds[index]);

export const packDirty = (pack: AdminPack, draft: PackDraft) =>
    Object.keys(packPatch(pack, draft)).length > 0 || soundsChanged(pack, draft);
