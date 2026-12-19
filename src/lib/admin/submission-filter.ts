import type { AdminSubmission, SubmissionQuery } from "@/lib/api/admin-submissions";
import type { SubmissionStatus } from "@/lib/api/submissions";

export type SubmissionFilter = "all" | SubmissionStatus;

export type SubmissionOrder = "oldest" | "newest";

export const SUBMISSION_FILTERS: readonly SubmissionFilter[] = [
    "PENDING",
    "NEEDS_CHANGES",
    "ACCEPTED",
    "REJECTED",
    "all",
];

export const DEFAULT_SUBMISSION_FILTER: SubmissionFilter = "PENDING";

export const SUBMISSION_FILTER_LABELS: Record<SubmissionFilter, string> = {
    all: "Toutes",
    PENDING: "En attente",
    NEEDS_CHANGES: "À modifier",
    ACCEPTED: "Acceptées",
    REJECTED: "Refusées",
};

export const submissionQuery = (filter: SubmissionFilter, page: number): SubmissionQuery => ({
    page,
    status: filter === "all" ? undefined : filter,
});

export const sortSubmissions = (
    submissions: readonly AdminSubmission[],
    order: SubmissionOrder,
): AdminSubmission[] => {
    const direction = order === "oldest" ? 1 : -1;
    return [...submissions].sort(
        (a, b) => direction * (Date.parse(a.createdAt) - Date.parse(b.createdAt)),
    );
};
