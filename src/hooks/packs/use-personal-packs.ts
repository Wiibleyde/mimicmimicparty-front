import { useQuery } from "@tanstack/react-query";
import {
    createPersonalPack,
    createShareCode,
    deletePersonalPack,
    fetchPersonalPack,
    listPersonalPacks,
    type PackVisibility,
    revokeShareCode,
    setPersonalPackSounds,
    updatePersonalPack,
} from "@/lib/api/personal-packs";
import { PLAYER_PACKS_KEY, usePackMutation } from "./use-pack-mutation";

type SoundIdsChange = (soundIds: readonly string[]) => readonly string[];

// Le PUT remplace toute la liste : partir de la version du serveur évite d'écraser un ajout récent.
async function changePackSounds(packId: string, change: SoundIdsChange) {
    const { soundIds } = await fetchPersonalPack(packId);
    return setPersonalPackSounds(packId, change(soundIds));
}

export const usePersonalPacks = (enabled = true) =>
    useQuery({
        queryKey: [PLAYER_PACKS_KEY, "mine"],
        queryFn: listPersonalPacks,
        retry: false,
        enabled,
    });

export const useCreatePersonalPack = () =>
    usePackMutation(createPersonalPack, { toastOnError: false });

export const usePersonalPackActions = (packId: string) => ({
    rename: usePackMutation((name: string) => updatePersonalPack(packId, { name }), {
        toastOnError: false,
    }),
    setVisibility: usePackMutation((visibility: PackVisibility) =>
        updatePersonalPack(packId, { visibility }),
    ),
    changeSounds: usePackMutation((change: SoundIdsChange) => changePackSounds(packId, change), {
        scopeId: `pack-sounds-${packId}`,
    }),
    createCode: usePackMutation(() => createShareCode(packId)),
    revokeCode: usePackMutation(() => revokeShareCode(packId)),
    remove: usePackMutation(() => deletePersonalPack(packId)),
});

export type PersonalPackActions = ReturnType<typeof usePersonalPackActions>;
