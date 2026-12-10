import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    fetchAdminSoundFeatures,
    listAdminPacks,
    listAdminSounds,
    regenerateAdminSoundFeatures,
    type SoundPatch,
    type SoundQuery,
    type SoundUpload,
    updateAdminSound,
    uploadAdminSound,
} from "@/lib/api/admin-sounds";

const SOUNDS_KEY = "admin-sounds";
const FEATURES_KEY = "admin-sound-features";

export function useAdminSounds(query: SoundQuery) {
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries({ queryKey: [SOUNDS_KEY] });

    const soundsQuery = useQuery({
        queryKey: [SOUNDS_KEY, query],
        queryFn: () => listAdminSounds(query),
        placeholderData: keepPreviousData,
        retry: false,
    });
    const upload = useMutation({
        mutationFn: (payload: SoundUpload) => uploadAdminSound(payload),
        onSuccess: refresh,
    });
    const update = useMutation({
        mutationFn: ({ id, patch }: { id: string; patch: SoundPatch }) =>
            updateAdminSound(id, patch),
        onSuccess: refresh,
    });
    const regenerate = useMutation({
        mutationFn: regenerateAdminSoundFeatures,
        onSuccess: (sound) => {
            void queryClient.invalidateQueries({ queryKey: [FEATURES_KEY, sound.id] });
            return refresh();
        },
    });

    return {
        page: soundsQuery.data,
        pending: soundsQuery.isPending,
        refreshing: soundsQuery.isPlaceholderData,
        error: soundsQuery.error,
        upload,
        update,
        regenerate,
    };
}

export const useAdminPacks = () =>
    useQuery({ queryKey: ["admin-packs"], queryFn: listAdminPacks, retry: false });

export const useSoundFeatures = (soundId: string) =>
    useQuery({
        queryKey: [FEATURES_KEY, soundId],
        queryFn: () => fetchAdminSoundFeatures(soundId),
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });
