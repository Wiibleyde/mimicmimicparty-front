import type { SoundFeatures } from "@/lib/ws/protocol";
import { apiUrl } from "./url";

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

class AdminSoundsError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "AdminSoundsError";
        this.code = code;
    }
}

async function requestAdminSounds<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), { credentials: "include", ...init });
    } catch {
        throw new AdminSoundsError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new AdminSoundsError(
            body?.error?.code ?? `HTTP_${response.status}`,
            body?.error?.message ?? response.statusText,
        );
    }
    return body as T;
}

export function listAdminSounds({ page, packId, category, active }: SoundQuery) {
    const params = new URLSearchParams({ page: String(page) });
    if (packId) params.set("packId", packId);
    if (category) params.set("category", category);
    if (active !== undefined) params.set("active", String(active));
    return requestAdminSounds<SoundPage>(`/admin/sounds?${params}`);
}

export async function listAdminPacks(): Promise<AdminPackRef[]> {
    const { packs } = await requestAdminSounds<{ packs: AdminPackRef[] }>("/admin/packs");
    return packs.map(({ id, name }) => ({ id, name }));
}

export function regenerateAdminSoundFeatures(soundId: string) {
    return requestAdminSounds<AdminSound>(`/admin/sounds/${soundId}/features/regenerate`, {
        method: "POST",
    });
}

export async function fetchAdminSoundFeatures(soundId: string): Promise<SoundFeatures> {
    const { features } = await requestAdminSounds<{ features: SoundFeatures }>(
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
    return requestAdminSounds<AdminSound>("/admin/sounds", { method: "POST", body: form });
}

export function updateAdminSound(soundId: string, patch: SoundPatch) {
    return requestAdminSounds<AdminSound>(`/admin/sounds/${soundId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
    });
}
