import { Badge } from "@/components/ui/badge";
import type { SubmissionStatus } from "@/lib/api/admin-submissions";

const STATUS_BADGES: Record<SubmissionStatus, { label: string; color: string }> = {
    PENDING: { label: "En attente", color: "bg-chart-2" },
    NEEDS_CHANGES: { label: "À modifier", color: "bg-chart-3" },
    ACCEPTED: { label: "Acceptée", color: "bg-chart-4" },
    REJECTED: { label: "Refusée", color: "bg-main" },
};

const AdminSubmissionStatusBadge = ({ status }: { status: SubmissionStatus }) => (
    <Badge className={STATUS_BADGES[status].color}>{STATUS_BADGES[status].label}</Badge>
);

export default AdminSubmissionStatusBadge;
