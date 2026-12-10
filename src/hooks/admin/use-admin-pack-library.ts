import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ADMIN_PACKS_KEY, ADMIN_SOUNDS_KEY } from "@/hooks/admin/use-admin-sounds";
import { type PackDraft, packPatch, soundsChanged } from "@/lib/admin/pack-form";
import {
    type AdminPack,
    createAdminPack,
    listAdminPackDetails,
    setAdminPackSounds,
    updateAdminPack,
} from "@/lib/api/admin-packs";
import { listAllAdminSounds } from "@/lib/api/admin-sounds";

const CATALOGUE_KEY = "admin-sound-catalogue";

type PackSave = { pack: AdminPack; draft: PackDraft };

async function savePack({ pack, draft }: PackSave) {
    const patch = packPatch(pack, draft);
    const hasPatch = Object.keys(patch).length > 0;
    const unpublishFirst = patch.published === false;
    let saved = pack;
    if (hasPatch && unpublishFirst) saved = await updateAdminPack(pack.id, patch);
    if (soundsChanged(pack, draft)) saved = await setAdminPackSounds(pack.id, draft.soundIds);
    if (hasPatch && !unpublishFirst) saved = await updateAdminPack(pack.id, patch);
    return saved;
}

export function useAdminPackLibrary() {
    const queryClient = useQueryClient();
    const refresh = () => {
        void queryClient.invalidateQueries({ queryKey: [ADMIN_SOUNDS_KEY] });
        return queryClient.invalidateQueries({ queryKey: [ADMIN_PACKS_KEY] });
    };

    const packsQuery = useQuery({
        queryKey: [ADMIN_PACKS_KEY],
        queryFn: listAdminPackDetails,
        retry: false,
    });
    const catalogueQuery = useQuery({
        queryKey: [CATALOGUE_KEY],
        queryFn: listAllAdminSounds,
        retry: false,
    });
    const create = useMutation({ mutationFn: createAdminPack, onSuccess: refresh });
    const save = useMutation({ mutationFn: savePack, onSettled: refresh });

    return {
        packs: packsQuery.data ?? [],
        packsPending: packsQuery.isPending,
        packsError: packsQuery.error,
        catalogue: catalogueQuery.data ?? [],
        cataloguePending: catalogueQuery.isPending,
        catalogueError: catalogueQuery.error,
        create,
        save,
    };
}
