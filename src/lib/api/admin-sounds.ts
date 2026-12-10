import type { SoundFeatures } from "@/lib/ws/protocol";
import { jsonRequest, requestApi } from "./api-request";
import { fetchAllPages } from "./fetch-all-pages";

export type AdminSound = {
    id: string;
    name: string;
    aliases: string[];
    category: string | null;
    durationMs: number;
    featuresVersion: number;
    active: boolean;
    packs: AdminPackRef[];
    playbackUrl: string;
};

export type AdminPackRef = { id: string; name: string };

export type SoundQuery = {
    page: number;
    packId?: string;
    category?: string;
    active?: boolean;
};

export type SoundPage = {
    items: AdminSound[];
    total: number;
    page: number;
    pageSize: number;
    categories: string[];
};

export type SoundUpload = {
    file: File;
    name: string;
    aliases: string[];
    category: string;
};

export type SoundPatch = Partial<Pick<AdminSound, "name" | "aliases" | "category" | "active">>;

const CATALOGUE_PAGE_SIZE = 100;

export function listAdminSounds({ page, packId, category, active }: SoundQuery) {
    const params = new URLSearchParams({ page: String(page) });
    if (packId) params.set("packId", packId);
    if (category) params.set("category", category);
    if (active !== undefined) params.set("active", String(active));
    return requestApi<SoundPage>(`/admin/sounds?${params}`);
}

export const listAllAdminSounds = (): Promise<AdminSound[]> =>
    fetchAllPages((page) =>
        requestApi<SoundPage>(`/admin/sounds?page=${page}&pageSize=${CATALOGUE_PAGE_SIZE}`),
    );

export function regenerateAdminSoundFeatures(soundId: string) {
    return requestApi<AdminSound>(`/admin/sounds/${soundId}/features/regenerate`, {
        method: "POST",
    });
}

export async function fetchAdminSoundFeatures(soundId: string): Promise<SoundFeatures> {
    const { features } = await requestApi<{ features: SoundFeatures }>(
        `/admin/sounds/${soundId}/features`,
    );
    return features;
}

export function uploadAdminSound({ file, name, aliases, category }: SoundUpload) {
    const form = new FormData();
    form.append("file", file);
    form.append("name", name);
    if (aliases.length > 0) form.append("aliases", aliases.join(","));
    if (category) form.append("category", category);
    return requestApi<AdminSound>("/admin/sounds", { method: "POST", body: form });
}

export function updateAdminSound(soundId: string, patch: SoundPatch) {
    return requestApi<AdminSound>(`/admin/sounds/${soundId}`, jsonRequest("PATCH", patch));
}
