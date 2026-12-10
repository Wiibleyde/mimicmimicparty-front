import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { submissionDateLabel } from "@/lib/admin/submission-form";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import { cn } from "@/lib/utils";
import AdminSubmissionStatusBadge from "./admin-submission-status-badge";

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
    <div className={cn("overflow-x-auto", adminPanelClassName)}>
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b-2 border-border">
                    {COLUMNS.map((column) => (
                        <th
                            key={column}
                            scope="col"
                            className={cn("px-4 py-3", adminLabelClassName)}
                        >
                            {column}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {submissions.length === 0 && (
                    <tr>
                        <td colSpan={COLUMNS.length} className="px-4 py-6 text-muted-foreground">
                            Aucune proposition.
                        </td>
                    </tr>
                )}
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
                            <AdminSubmissionStatusBadge status={submission.status} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default AdminSubmissionsTable;
