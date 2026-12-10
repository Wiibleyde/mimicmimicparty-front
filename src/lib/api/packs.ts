import type { PackAccess } from "@/lib/api/admin-packs";
import { apiUrl } from "./url";

export type PublicPack = {
    id: string;
    name: string;
    accessType: PackAccess;
    soundCount: number;
    coverUrl: string | null;
    previewUrl: string;
};

export async function fetchPublicPacks(): Promise<PublicPack[]> {
    const response = await fetch(apiUrl("/packs"));
    if (!response.ok) throw new Error(`Packs indisponibles (${response.status})`);
    const { packs } = (await response.json()) as { packs: PublicPack[] };
    return packs;
}
