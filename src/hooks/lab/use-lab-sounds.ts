import { useQuery } from "@tanstack/react-query";
import { fetchReferenceFeatures, type LabSound, listLabSounds } from "@/lib/api/lab";

/** Catalogue admin des sons et features de référence du son choisi. */
export function useLabSounds(adminKey: string, soundId: string | null) {
    const soundsQuery = useQuery({
        queryKey: ["lab-sounds", adminKey],
        queryFn: () => listLabSounds(adminKey),
        retry: false,
    });
    const sounds = soundsQuery.data ?? [];
    const sound: LabSound | null = sounds.find((candidate) => candidate.id === soundId) ?? null;

    const referenceQuery = useQuery({
        queryKey: ["lab-features", adminKey, soundId],
        queryFn: () => fetchReferenceFeatures(adminKey, soundId ?? ""),
        enabled: soundId !== null,
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });

    return {
        sounds,
        sound,
        catalogPending: soundsQuery.isPending,
        catalogFailed: soundsQuery.isLoadingError,
        catalogError: soundsQuery.error,
        reference: referenceQuery.data ?? null,
        referenceFailed: referenceQuery.isError,
        referenceError: referenceQuery.error,
    };
}
