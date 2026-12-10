import type { SoundFeatures } from "@/lib/ws/protocol";
import { jsonRequest, requestAdmin } from "./admin-request";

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
    return requestAdmin<SoundPage>(`/admin/sounds?${params}`);
}

export async function listAllAdminSounds(): Promise<AdminSound[]> {
    const sounds: AdminSound[] = [];
    for (let page = 1; ; page++) {
        const { items, total } = await requestAdmin<SoundPage>(
            `/admin/sounds?page=${page}&pageSize=${CATALOGUE_PAGE_SIZE}`,
        );
        sounds.push(...items);
        if (items.length === 0 || sounds.length >= total) return sounds;
    }
}

export async function listAdminPacks(): Promise<AdminPackRef[]> {
    const { packs } = await requestAdmin<{ packs: AdminPackRef[] }>("/admin/packs");
    return packs.map(({ id, name }) => ({ id, name }));
}

export function regenerateAdminSoundFeatures(soundId: string) {
    return requestAdmin<AdminSound>(`/admin/sounds/${soundId}/features/regenerate`, {
        method: "POST",
    });
}

export async function fetchAdminSoundFeatures(soundId: string): Promise<SoundFeatures> {
    const { features } = await requestAdmin<{ features: SoundFeatures }>(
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
    return requestAdmin<AdminSound>("/admin/sounds", { method: "POST", body: form });
}

export function updateAdminSound(soundId: string, patch: SoundPatch) {
    return requestAdmin<AdminSound>(`/admin/sounds/${soundId}`, jsonRequest("PATCH", patch));
}
