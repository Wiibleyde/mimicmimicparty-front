import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    acceptAdminSubmission,
    declineAdminSubmission,
    listAdminSubmissions,
    type SubmissionAcceptance,
    type SubmissionDecision,
    type SubmissionQuery,
} from "@/lib/api/admin-submissions";

const SUBMISSIONS_KEY = "admin-submissions";
const SOUNDS_KEY = "admin-sounds";

export function useAdminSubmissions(query: SubmissionQuery) {
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries({ queryKey: [SUBMISSIONS_KEY] });

    const submissionsQuery = useQuery({
        queryKey: [SUBMISSIONS_KEY, query],
        queryFn: () => listAdminSubmissions(query),
        placeholderData: keepPreviousData,
        retry: false,
    });
    const accept = useMutation({
        mutationFn: ({ id, acceptance }: { id: string; acceptance: SubmissionAcceptance }) =>
            acceptAdminSubmission(id, acceptance),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: [SOUNDS_KEY] });
            return refresh();
        },
    });
    const decline = useMutation({
        mutationFn: ({ id, decision }: { id: string; decision: SubmissionDecision }) =>
            declineAdminSubmission(id, decision),
        onSuccess: refresh,
    });

    return {
        page: submissionsQuery.data,
        pending: submissionsQuery.isPending,
        refreshing: submissionsQuery.isPlaceholderData,
        error: submissionsQuery.error,
        accept,
        decline,
    };
}
