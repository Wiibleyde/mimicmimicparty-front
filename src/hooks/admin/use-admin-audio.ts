import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchAdminAudio } from "@/lib/api/admin-audio";

export function useAdminAudio(audioUrl: string, unavailableMessage: string) {
    const query = useQuery({
        queryKey: ["admin-audio", audioUrl],
        queryFn: () => fetchAdminAudio(audioUrl, unavailableMessage),
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!query.data) return;
        const url = URL.createObjectURL(query.data);
        setObjectUrl(url);
        return () => {
            URL.revokeObjectURL(url);
            setObjectUrl(null);
        };
    }, [query.data]);

    return { objectUrl, error: query.error };
}
