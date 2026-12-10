import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { listAdminSubmissions, type SubmissionQuery } from "@/lib/api/admin-submissions";

export function useAdminSubmissions(query: SubmissionQuery) {
    const submissionsQuery = useQuery({
        queryKey: ["admin-submissions", query],
        queryFn: () => listAdminSubmissions(query),
        placeholderData: keepPreviousData,
        retry: false,
    });

    return {
        page: submissionsQuery.data,
        pending: submissionsQuery.isPending,
        refreshing: submissionsQuery.isPlaceholderData,
        error: submissionsQuery.error,
    };
}
