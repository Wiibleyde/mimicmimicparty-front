import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchReportAudio, listAllOpenReports } from "@/lib/api/admin-reports";

export const useOpenReports = () =>
    useQuery({
        queryKey: ["admin-reports"],
        queryFn: listAllOpenReports,
        retry: false,
    });

export function useReportAudio(audioUrl: string) {
    const query = useQuery({
        queryKey: ["admin-report-audio", audioUrl],
        queryFn: () => fetchReportAudio(audioUrl),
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
