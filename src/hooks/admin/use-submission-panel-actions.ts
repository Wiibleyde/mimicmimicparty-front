import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ADMIN_SOUNDS_KEY } from "@/hooks/admin/use-admin-sounds";
import { ADMIN_SUBMISSIONS_KEY } from "@/hooks/admin/use-admin-submissions";
import {
    acceptAdminSubmission,
    declineAdminSubmission,
    type SubmissionAcceptance,
    type SubmissionDecision,
} from "@/lib/api/admin-submissions";
import { SUBMISSION_MUTATION, useSubmissionRuns } from "./use-submission-runs";

export function useSubmissionPanelActions(submissionId: string) {
    const queryClient = useQueryClient();
    const settled = () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: [ADMIN_SUBMISSIONS_KEY] }),
            queryClient.invalidateQueries({ queryKey: [ADMIN_SOUNDS_KEY] }),
        ]);

    const accept = useMutation({
        mutationKey: [SUBMISSION_MUTATION, submissionId, "accept"],
        mutationFn: (acceptance: SubmissionAcceptance) =>
            acceptAdminSubmission(submissionId, acceptance),
        onSettled: settled,
    });
    const decline = useMutation({
        mutationKey: [SUBMISSION_MUTATION, submissionId, "decline"],
        mutationFn: (decision: SubmissionDecision) =>
            declineAdminSubmission(submissionId, decision),
        onSettled: settled,
    });

    const { runs, latest } = useSubmissionRuns(submissionId);

    return {
        busy: runs.some((run) => run.status === "pending"),
        accepting: runs.some((run) => run.status === "pending" && run.action === "accept"),
        errorMessage: latest?.status === "error" ? (latest.error?.message ?? null) : null,
        accept: accept.mutate,
        decline: decline.mutate,
    };
}
