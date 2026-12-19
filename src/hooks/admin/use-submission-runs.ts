import { useMutationState } from "@tanstack/react-query";

export const SUBMISSION_MUTATION = "admin-submission";

export function useSubmissionRuns(submissionId: string | undefined) {
    const runs = useMutationState({
        filters: { mutationKey: [SUBMISSION_MUTATION, submissionId] },
        select: (mutation) => ({
            action: mutation.options.mutationKey?.[2],
            status: mutation.state.status,
            error: mutation.state.error,
            submittedAt: mutation.state.submittedAt,
        }),
    });
    const latest = runs.reduce<(typeof runs)[number] | null>(
        (last, run) => (last && last.submittedAt > run.submittedAt ? last : run),
        null,
    );
    return { runs, latest };
}
