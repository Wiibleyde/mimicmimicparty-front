import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    type AdminSound,
    fetchAdminSoundFeatures,
    listAdminSounds,
    type SoundPatch,
    type SoundUpload,
    updateAdminSound,
    uploadAdminSound,
} from "@/lib/api/admin-sounds";

const SOUNDS_KEY = ["admin-sounds"];

export function useAdminSounds() {
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries({ queryKey: SOUNDS_KEY });

    const soundsQuery = useQuery({ queryKey: SOUNDS_KEY, queryFn: listAdminSounds, retry: false });
    const upload = useMutation({
        mutationFn: (payload: SoundUpload) => uploadAdminSound(payload),
        onSuccess: refresh,
    });
    const update = useMutation({
        mutationFn: ({ id, patch }: { id: string; patch: SoundPatch }) =>
            updateAdminSound(id, patch),
        onSuccess: refresh,
    });

    return {
        sounds: soundsQuery.data ?? ([] as AdminSound[]),
        pending: soundsQuery.isPending,
        error: soundsQuery.error,
        upload,
        update,
    };
}

export const useSoundFeatures = (soundId: string) =>
    useQuery({
        queryKey: ["admin-sound-features", soundId],
        queryFn: () => fetchAdminSoundFeatures(soundId),
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });
