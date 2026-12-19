import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listMySubmissions, type SubmissionUpload, submitSound } from "@/lib/api/submissions";

const MY_SUBMISSIONS_KEY = "my-submissions";

export function useMySubmissions(page: number) {
    return useQuery({
        queryKey: [MY_SUBMISSIONS_KEY, page],
        queryFn: () => listMySubmissions(page),
        placeholderData: keepPreviousData,
        retry: false,
    });
}

export function useSubmitSound() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: SubmissionUpload) => submitSound(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [MY_SUBMISSIONS_KEY] }),
    });
}
