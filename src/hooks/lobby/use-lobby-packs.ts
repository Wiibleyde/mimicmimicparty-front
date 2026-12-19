import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { usePersonalPacks } from "@/hooks/packs/use-personal-packs";
import { useSharedPacks } from "@/hooks/packs/use-shared-packs";
import { fetchPublicPacks } from "@/lib/api/packs";
import {
    type LobbyPack,
    ownLobbyPack,
    sharedLobbyPack,
    togglePack,
} from "@/lib/lobby/pack-selection";
import type { ClientMessage, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyPacks(send: (message: ClientMessage) => boolean) {
    const query = useQuery({ queryKey: ["public-packs"], queryFn: fetchPublicPacks, retry: false });
    const { account, loading: accountLoading } = useAuth();
    const personal = usePersonalPacks(account !== null);
    const shared = useSharedPacks(account !== null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const toggle = (packId: string) => {
        const next = togglePack(selectedIds, packId);
        if (send({ type: "update_settings", payload: { packIds: next } })) setSelectedIds(next);
    };

    const packs: LobbyPack[] = [
        ...(query.data ?? []),
        ...(personal.data ?? []).map(ownLobbyPack),
        ...(shared.data ?? []).map(sharedLobbyPack),
    ];

    return {
        packs,
        loading: query.isPending || accountLoading || personal.isLoading || shared.isLoading,
        failed: query.isError,
        personalFailed: personal.isError || shared.isError,
        selectedIds,
        toggle,
        applySettings: (settings: RoomSettings) => setSelectedIds(settings.packIds),
    };
}
