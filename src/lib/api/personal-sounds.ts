import { requestApi } from "./api-request";
import { fetchAllPages } from "./fetch-all-pages";

const LIBRARY_PAGE_SIZE = 100;

export type PackSound = {
    id: string;
    name: string;
    playbackUrl: string;
};

export type PersonalSoundUpload = { file: File; name: string };

export async function listPersonalSounds(): Promise<PackSound[]> {
    const { sounds } = await requestApi<{ sounds: PackSound[] }>("/me/sounds");
    return sounds;
}

export const listLibrarySounds = () =>
    fetchAllPages((page) =>
        requestApi<{ items: PackSound[]; total: number }>(
            `/sounds?page=${page}&pageSize=${LIBRARY_PAGE_SIZE}`,
        ),
    );

export function uploadPersonalSound({ file, name }: PersonalSoundUpload) {
    const form = new FormData();
    form.append("file", file);
    form.append("name", name);
    return requestApi<PackSound>("/me/sounds", { method: "POST", body: form });
}

export const deletePersonalSound = (soundId: string) =>
    requestApi<void>(`/me/sounds/${soundId}`, { method: "DELETE" });
