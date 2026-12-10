import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type PackDraft, packPatch, soundsChanged } from "@/lib/admin/pack-form";
import {
    type AdminPack,
    createAdminPack,
    listAdminPackDetails,
    setAdminPackSounds,
    updateAdminPack,
} from "@/lib/api/admin-packs";
import { listAllAdminSounds } from "@/lib/api/admin-sounds";

const PACKS_KEY = "admin-pack-details";
const CATALOGUE_KEY = "admin-sound-catalogue";

type PackSave = { pack: AdminPack; draft: PackDraft };

async function savePack({ pack, draft }: PackSave) {
    let saved = pack;
    if (soundsChanged(pack, draft)) saved = await setAdminPackSounds(pack.id, draft.soundIds);
    const patch = packPatch(pack, draft);
    if (Object.keys(patch).length > 0) saved = await updateAdminPack(pack.id, patch);
    return saved;
}

export function useAdminPackLibrary() {
    const queryClient = useQueryClient();
    const refresh = () => {
        void queryClient.invalidateQueries({ queryKey: ["admin-packs"] });
        void queryClient.invalidateQueries({ queryKey: ["admin-sounds"] });
        return queryClient.invalidateQueries({ queryKey: [PACKS_KEY] });
    };

    const packsQuery = useQuery({
        queryKey: [PACKS_KEY],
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
        catalogueError: catalogueQuery.error,
        create,
        save,
    };
}
