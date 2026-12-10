import type { MySubmission } from "@/lib/api/submissions";
import SubmissionStatusBadge from "./submission-status-badge";

const MySubmissionRow = ({ submission }: { submission: MySubmission }) => (
    <li className="flex flex-col gap-1.5 rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow">
        <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate font-bold">{submission.name}</p>
            <SubmissionStatusBadge status={submission.status} />
        </div>
        {submission.reviewComment && (
            <p className="text-sm text-muted-foreground">Motif : {submission.reviewComment}</p>
        )}
    </li>
);

export default MySubmissionRow;
