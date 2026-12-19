import type { SoundFeatures } from "@/lib/ws/protocol";
import { ApiError, requestApi } from "./api-request";
import { fetchAllPages } from "./fetch-all-pages";

export type LabSound = {
    id: string;
    name: string;
    durationMs: number;
    active: boolean;
    playbackUrl: string;
};

export class LabApiError extends ApiError {}

const adminGet = <T>(path: string, adminKey: string) =>
    requestApi<T>(
        path,
        { credentials: "omit", headers: { Authorization: `Bearer ${adminKey}` } },
        LabApiError,
    );

const LAB_PAGE_SIZE = 100;

export const listLabSounds = (adminKey: string): Promise<LabSound[]> =>
    fetchAllPages((page) =>
        adminGet<{ items: LabSound[]; total: number }>(
            `/admin/sounds?page=${page}&pageSize=${LAB_PAGE_SIZE}`,
            adminKey,
        ),
    );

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
