import { jsonRequest, requestAdmin } from "./admin-request";

export type PackAccess = "FREE" | "SHOP";

export type AdminPack = {
    id: string;
    name: string;
    accessType: PackAccess;
    published: boolean;
    soundIds: string[];
    activeSoundCount: number;
};

type NewPack = { name: string; accessType: PackAccess };

export type PackPatch = Partial<Pick<AdminPack, "name" | "accessType" | "published">>;

export async function listAdminPackDetails(): Promise<AdminPack[]> {
    const { packs } = await requestAdmin<{ packs: AdminPack[] }>("/admin/packs");
    return packs;
}

export const createAdminPack = (pack: NewPack) =>
    requestAdmin<AdminPack>("/admin/packs", jsonRequest("POST", pack));

export const updateAdminPack = (packId: string, patch: PackPatch) =>
    requestAdmin<AdminPack>(`/admin/packs/${packId}`, jsonRequest("PATCH", patch));

export const setAdminPackSounds = (packId: string, soundIds: readonly string[]) =>
    requestAdmin<AdminPack>(`/admin/packs/${packId}/sounds`, jsonRequest("PUT", { soundIds }));
