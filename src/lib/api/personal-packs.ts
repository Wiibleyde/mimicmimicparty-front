import { jsonRequest, requestApi } from "./api-request";

export type PackVisibility = "PRIVATE" | "FRIENDS";

export type PersonalPack = {
    id: string;
    name: string;
    visibility: PackVisibility;
    shareCode: string | null;
    soundIds: string[];
    activeSoundCount: number;
    previewUrl: string | null;
};

export type SharedPack = {
    id: string;
    name: string;
    owner: { id: string; pseudo: string };
    soundCount: number;
    previewUrl: string | null;
};

type PersonalPackPatch = Partial<Pick<PersonalPack, "name" | "visibility">>;

export async function listPersonalPacks(): Promise<PersonalPack[]> {
    const { packs } = await requestApi<{ packs: PersonalPack[] }>("/me/packs");
    return packs;
}

export const fetchPersonalPack = (packId: string) =>
    requestApi<PersonalPack>(`/me/packs/${packId}`);

export const createPersonalPack = (name: string) =>
    requestApi<PersonalPack>("/me/packs", jsonRequest("POST", { name }));

export const updatePersonalPack = (packId: string, patch: PersonalPackPatch) =>
    requestApi<PersonalPack>(`/me/packs/${packId}`, jsonRequest("PATCH", patch));

export const setPersonalPackSounds = (packId: string, soundIds: readonly string[]) =>
    requestApi<PersonalPack>(`/me/packs/${packId}/sounds`, jsonRequest("PUT", { soundIds }));

export const deletePersonalPack = (packId: string) =>
    requestApi<void>(`/me/packs/${packId}`, { method: "DELETE" });

export const createShareCode = (packId: string) =>
    requestApi<PersonalPack>(`/me/packs/${packId}/share-code`, { method: "POST" });

export const revokeShareCode = (packId: string) =>
    requestApi<PersonalPack>(`/me/packs/${packId}/share-code`, { method: "DELETE" });

export async function listSharedPacks(): Promise<SharedPack[]> {
    const { packs } = await requestApi<{ packs: SharedPack[] }>("/me/shared-packs");
    return packs;
}

export const joinSharedPack = (code: string) =>
    requestApi<SharedPack>("/me/shared-packs", jsonRequest("POST", { code }));

export const leaveSharedPack = (packId: string) =>
    requestApi<void>(`/me/shared-packs/${packId}`, { method: "DELETE" });
