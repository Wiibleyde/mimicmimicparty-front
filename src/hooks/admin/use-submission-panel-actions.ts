import type { useAdminSubmissions } from "@/hooks/admin/use-admin-submissions";
import type {
    AdminSubmission,
    SubmissionAcceptance,
    SubmissionDecision,
} from "@/lib/api/admin-submissions";

type Mutations = Pick<ReturnType<typeof useAdminSubmissions>, "accept" | "decline">;

export function useSubmissionPanelActions(
    submission: AdminSubmission,
    { accept, decline }: Mutations,
) {
    const ownAccept = accept.variables?.id === submission.id;
    const ownDecline = decline.variables?.id === submission.id;
    const error = (ownAccept ? accept.error : null) ?? (ownDecline ? decline.error : null);
    const accepting = ownAccept && accept.isPending;
    const declining = ownDecline && decline.isPending;

    return {
        busy: accepting || declining,
        accepting,
        errorMessage: error?.message ?? null,
        accept: (acceptance: SubmissionAcceptance) => {
            decline.reset();
            accept.mutate({ id: submission.id, acceptance });
        },
        decline: (decision: SubmissionDecision) => {
            accept.reset();
            decline.mutate({ id: submission.id, decision });
        },
    };
}
