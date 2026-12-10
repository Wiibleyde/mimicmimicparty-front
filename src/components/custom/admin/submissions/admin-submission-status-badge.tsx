import { Badge } from "@/components/ui/badge";
import { SUBMISSION_FILTER_LABELS } from "@/lib/admin/submission-filter";
import type { SubmissionStatus } from "@/lib/api/admin-submissions";

const STATUS_COLORS: Record<SubmissionStatus, string> = {
    PENDING: "bg-chart-2",
    NEEDS_CHANGES: "bg-chart-3",
    ACCEPTED: "bg-chart-4",
    REJECTED: "bg-main",
};

const AdminSubmissionStatusBadge = ({ status }: { status: SubmissionStatus }) => (
    <Badge className={STATUS_COLORS[status]}>{SUBMISSION_FILTER_LABELS[status]}</Badge>
);

export default AdminSubmissionStatusBadge;
