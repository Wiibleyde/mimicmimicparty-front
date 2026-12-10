import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchPublicPacks } from "@/lib/api/packs";
import { defaultPackSelection, togglePack } from "@/lib/lobby/pack-selection";

export function useLobbyPacks() {
    const query = useQuery({
        queryKey: ["public-packs"],
        queryFn: fetchPublicPacks,
        retry: false,
    });
    const [chosen, setChosen] = useState<string[] | null>(null);

    const packs = query.data ?? [];
    const selectedIds = chosen ?? defaultPackSelection(packs);

    return {
        packs,
        loading: query.isPending,
        failed: query.isError,
        selectedIds,
        toggle: (packId: string) => setChosen(togglePack(selectedIds, packId)),
        packIds: query.isSuccess && packs.length > 0 ? selectedIds : undefined,
    };
}
