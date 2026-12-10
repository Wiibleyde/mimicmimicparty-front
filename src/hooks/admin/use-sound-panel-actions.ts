import type { useAdminSounds } from "@/hooks/admin/use-admin-sounds";
import type { AdminSound, SoundPatch } from "@/lib/api/admin-sounds";

type Mutations = Pick<ReturnType<typeof useAdminSounds>, "update" | "regenerate">;

export function useSoundPanelActions(sound: AdminSound, { update, regenerate }: Mutations) {
    const ownUpdate = update.variables?.id === sound.id;
    const ownRegenerate = regenerate.variables === sound.id;
    const error = (ownUpdate ? update.error : null) ?? (ownRegenerate ? regenerate.error : null);
    const saving = ownUpdate && update.isPending;
    const regenerating = ownRegenerate && regenerate.isPending;

    return {
        busy: saving || regenerating,
        regenerating,
        errorMessage: error?.message ?? null,
        save: (patch: SoundPatch) => {
            regenerate.reset();
            update.mutate({ id: sound.id, patch });
        },
        regenerate: () => {
            update.reset();
            regenerate.mutate(sound.id);
        },
    };
}
