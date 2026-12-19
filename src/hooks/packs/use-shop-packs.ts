import { useQuery } from "@tanstack/react-query";
import { listOwnedShopPacks, listShopPacks, obtainShopPack } from "@/lib/api/shop";
import { PLAYER_PACKS_KEY, usePackMutation } from "./use-pack-mutation";

export const useShopPacks = (accountId: string | null) =>
    useQuery({
        queryKey: [PLAYER_PACKS_KEY, "shop", accountId],
        queryFn: listShopPacks,
        retry: false,
    });

export const useOwnedShopPacks = (enabled = true) =>
    useQuery({
        queryKey: [PLAYER_PACKS_KEY, "shop-owned"],
        queryFn: listOwnedShopPacks,
        retry: false,
        enabled,
    });

export const useObtainShopPack = () => usePackMutation(obtainShopPack);
