import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchPublicPacks } from "@/lib/api/packs";
import { togglePack } from "@/lib/lobby/pack-selection";
import type { ClientMessage, RoomSettings } from "@/lib/ws/protocol";

export function useLobbyPacks(send: (message: ClientMessage) => boolean) {
    const query = useQuery({ queryKey: ["public-packs"], queryFn: fetchPublicPacks, retry: false });
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const toggle = (packId: string) => {
        const next = togglePack(selectedIds, packId);
        if (send({ type: "update_settings", payload: { packIds: next } })) setSelectedIds(next);
    };

    return {
        packs: query.data ?? [],
        loading: query.isPending,
        failed: query.isError,
        selectedIds,
        toggle,
        applySettings: (settings: RoomSettings) => setSelectedIds(settings.packIds),
    };
}
