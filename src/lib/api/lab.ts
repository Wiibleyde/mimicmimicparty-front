import type { SoundFeatures } from "@/lib/ws/protocol";
import { apiUrl } from "./url";

export type LabSound = {
    id: string;
    name: string;
    durationMs: number;
    active: boolean;
    playbackUrl: string;
};

export class LabApiError extends Error {
    code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "LabApiError";
        this.code = code;
    }
}

async function adminGet<T>(path: string, adminKey: string): Promise<T> {
    let response: Response;
    try {
        response = await fetch(apiUrl(path), {
            headers: { Authorization: `Bearer ${adminKey}` },
        });
    } catch {
        throw new LabApiError("NETWORK_ERROR", "Impossible de joindre le serveur.");
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new LabApiError(
            body?.error?.code ?? `HTTP_${response.status}`,
            body?.error?.message ?? response.statusText,
        );
    }
    return body as T;
}

const LAB_PAGE_SIZE = 100;

export async function listLabSounds(adminKey: string): Promise<LabSound[]> {
    const sounds: LabSound[] = [];
    for (let page = 1; ; page++) {
        const { items, total } = await adminGet<{ items: LabSound[]; total: number }>(
            `/admin/sounds?page=${page}&pageSize=${LAB_PAGE_SIZE}`,
            adminKey,
        );
        sounds.push(...items);
        if (items.length === 0 || sounds.length >= total) return sounds;
    }
}

export async function fetchReferenceFeatures(
    adminKey: string,
    soundId: string,
): Promise<SoundFeatures> {
    const { features } = await adminGet<{ features: SoundFeatures }>(
        `/admin/sounds/${soundId}/features`,
        adminKey,
    );
    return features;
}
