import { requestApi } from "./api-request";

export type ShopPack = {
    id: string;
    name: string;
    soundCount: number;
    coverUrl: string | null;
    previewUrl: string | null;
    owned: boolean;
};

export async function listShopPacks(): Promise<ShopPack[]> {
    const { packs } = await requestApi<{ packs: ShopPack[] }>("/shop/packs");
    return packs;
}

export async function listOwnedShopPacks(): Promise<ShopPack[]> {
    const { packs } = await requestApi<{ packs: ShopPack[] }>("/me/shop/packs");
    return packs;
}

export const obtainShopPack = (packId: string) =>
    requestApi<ShopPack>(`/me/shop/packs/${packId}`, { method: "POST" });
