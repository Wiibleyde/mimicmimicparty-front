import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchReportAudio, listOpenReports } from "@/lib/api/admin-reports";

export const useOpenReports = (page: number) =>
    useQuery({
        queryKey: ["admin-reports", page],
        queryFn: () => listOpenReports(page),
        placeholderData: keepPreviousData,
        retry: false,
    });

export const useReportAudio = (audioUrl: string) =>
    useQuery({
        queryKey: ["admin-report-audio", audioUrl],
        queryFn: async () => URL.createObjectURL(await fetchReportAudio(audioUrl)),
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
    });
