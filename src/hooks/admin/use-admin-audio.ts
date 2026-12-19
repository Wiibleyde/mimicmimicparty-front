import { useQuery } from "@tanstack/react-query";
import { useObjectUrl } from "@/hooks/audio/use-object-url";
import { fetchAdminAudio } from "@/lib/api/admin-audio";

export function useAdminAudio(audioUrl: string, unavailableMessage: string) {
    const query = useQuery({
        queryKey: ["admin-audio", audioUrl],
        queryFn: () => fetchAdminAudio(audioUrl, unavailableMessage),
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });
    const objectUrl = useObjectUrl(query.data ?? null);

    return { objectUrl, error: query.error };
}
