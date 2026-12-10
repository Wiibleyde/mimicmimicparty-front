import { useId, useState } from "react";
import { adminLabelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SUBMISSION_COMMENT_MAX_LENGTH } from "@/lib/admin/submission-form";
import type { SubmissionDecision } from "@/lib/api/admin-submissions";

type AdminSubmissionDecisionProps = {
    disabled: boolean;
    onDecide: (decision: SubmissionDecision) => void;
};

const AdminSubmissionDecision = ({ disabled, onDecide }: AdminSubmissionDecisionProps) => {
    const commentId = useId();
    const [comment, setComment] = useState("");
    const trimmed = comment.trim();
    const decide = (status: SubmissionDecision["status"]) => onDecide({ status, comment: trimmed });

    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={commentId} className={adminLabelClassName}>
                Motif ou modification demandée
            </Label>
            <textarea
                id={commentId}
                value={comment}
                maxLength={SUBMISSION_COMMENT_MAX_LENGTH}
                rows={3}
                onChange={(event) => setComment(event.target.value)}
                className="rounded-base border-2 border-border bg-secondary-background p-2 text-sm"
            />
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="neutral"
                    className="flex-1"
                    disabled={disabled || !trimmed}
                    onClick={() => decide("NEEDS_CHANGES")}
                >
                    Demander une modification
                </Button>
                <Button
                    type="button"
                    variant="neutral"
                    className="flex-1"
                    disabled={disabled || !trimmed}
                    onClick={() => decide("REJECTED")}
                >
                    Refuser
                </Button>
            </div>
        </div>
    );
};

export default AdminSubmissionDecision;
