import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { PLAYER_PACKS_KEY } from "@/hooks/packs/use-pack-mutation";
import { usePersonalPacks } from "@/hooks/packs/use-personal-packs";
import { useSharedPacks } from "@/hooks/packs/use-shared-packs";
import { useOwnedShopPacks } from "@/hooks/packs/use-shop-packs";
import { fetchPublicPacks } from "@/lib/api/packs";
import {
    type LobbyPack,
    ownLobbyPack,
    sharedLobbyPack,
    togglePack,
} from "@/lib/lobby/pack-selection";
import type { ClientMessage, RoomSettings } from "@/lib/ws/protocol";

const PUBLIC_PACKS_KEY = "public-packs";

export function useLobbyPacks(
    send: (message: ClientMessage) => boolean,
    roomUserId: string | null,
    inWaitingRoom: boolean,
) {
    const queryClient = useQueryClient();
    const query = useQuery({
        queryKey: [PUBLIC_PACKS_KEY],
        queryFn: fetchPublicPacks,
        retry: false,
        enabled: inWaitingRoom,
    });
    const { account, loading: accountLoading } = useAuth();
    // Le back juge l'accès sur le compte enregistré à l'entrée en salle, pas sur la session actuelle.
    const accountInRoom = account !== null && account.id === roomUserId;
    const accountPacksActive = accountInRoom && inWaitingRoom;
    const personal = usePersonalPacks(accountPacksActive);
    const shared = useSharedPacks(accountPacksActive);
    const ownedShop = useOwnedShopPacks(accountPacksActive);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const toggle = (packId: string) => {
        const next = togglePack(selectedIds, packId);
        if (send({ type: "update_settings", payload: { packIds: next } })) setSelectedIds(next);
    };

    const packs: LobbyPack[] = [
        ...(query.data ?? []).map((pack) => ({
            ...pack,
            owned: accountInRoom && ownedShop.data?.some(({ id }) => id === pack.id),
        })),
        ...(accountInRoom ? (personal.data ?? []) : []).map(ownLobbyPack),
        ...(accountInRoom ? (shared.data ?? []) : []).map(sharedLobbyPack),
    ];

    const refresh = () => {
        for (const key of [PUBLIC_PACKS_KEY, PLAYER_PACKS_KEY]) {
            void queryClient.invalidateQueries({ queryKey: [key] });
        }
    };

    return {
        packs,
        loading:
            query.isPending ||
            accountLoading ||
            personal.isLoading ||
            shared.isLoading ||
            ownedShop.isLoading,
        failed: query.isError,
        personalFailed: accountInRoom && (personal.isError || shared.isError || ownedShop.isError),
        selectedIds,
        toggle,
        refresh,
        clear: () => {
            if (send({ type: "update_settings", payload: { packIds: [] } })) setSelectedIds([]);
        },
        applySettings: (settings: RoomSettings) => setSelectedIds(settings.packIds),
    };
}
