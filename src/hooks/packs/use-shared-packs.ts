import { useQuery } from "@tanstack/react-query";
import { joinSharedPack, leaveSharedPack, listSharedPacks } from "@/lib/api/personal-packs";
import { parseShareCode } from "@/lib/packs/share-code";
import { PLAYER_PACKS_KEY, usePackMutation } from "./use-pack-mutation";

const UNKNOWN_CODE_MESSAGE = "Aucun pack ne correspond à ce code";

async function joinByCode(input: string) {
    const code = parseShareCode(input);
    if (!code) throw new Error(UNKNOWN_CODE_MESSAGE);
    return joinSharedPack(code);
}

export const useSharedPacks = (enabled = true) =>
    useQuery({
        queryKey: [PLAYER_PACKS_KEY, "shared"],
        queryFn: listSharedPacks,
        retry: false,
        enabled,
    });

export const useJoinSharedPack = () => usePackMutation(joinByCode, { toastOnError: false });

export const useLeaveSharedPack = () => usePackMutation(leaveSharedPack);
