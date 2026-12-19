import AdminTableShell from "@/components/custom/admin/admin-table-shell";
import SubmissionStatusBadge from "@/components/custom/submissions/submission-status-badge";
import { submissionDateLabel } from "@/lib/admin/submission-form";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import { cn } from "@/lib/utils";

const COLUMNS = ["Son", "Catégorie", "Proposé le", "Statut"];

type AdminSubmissionsTableProps = {
    submissions: readonly AdminSubmission[];
    selectedId: string | null;
    onSelect: (submissionId: string) => void;
};

const AdminSubmissionsTable = ({
    submissions,
    selectedId,
    onSelect,
}: AdminSubmissionsTableProps) => (
    <AdminTableShell
        columns={COLUMNS}
        emptyLabel="Aucune proposition."
        empty={submissions.length === 0}
    >
        {submissions.map((submission) => (
            <tr
                key={submission.id}
                className={cn(
                    "border-b-2 border-border last:border-b-0",
                    submission.id === selectedId && "bg-chart-2",
                )}
            >
                <td className="px-4 py-3 font-bold">
                    <button
                        type="button"
                        className="text-left"
                        aria-pressed={submission.id === selectedId}
                        onClick={() => onSelect(submission.id)}
                    >
                        {submission.name}
                    </button>
                </td>
                <td className="px-4 py-3">{submission.category}</td>
                <td className="px-4 py-3">{submissionDateLabel(submission.createdAt)}</td>
                <td className="px-4 py-3">
                    <SubmissionStatusBadge status={submission.status} />
                </td>
            </tr>
        ))}
    </AdminTableShell>
);

export default AdminSubmissionsTable;
