import { useId, useState } from "react";
import { adminLabelClassName, adminPanelClassName } from "@/components/custom/admin/admin-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { useAdminSubmissions } from "@/hooks/admin/use-admin-submissions";
import { useSubmissionPanelActions } from "@/hooks/admin/use-submission-panel-actions";
import {
    submissionAcceptance,
    submissionDateLabel,
    submissionFormValues,
} from "@/lib/admin/submission-form";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import { apiUrl } from "@/lib/api/url";
import { cn } from "@/lib/utils";
import AdminSubmissionDecision from "./admin-submission-decision";
import AdminSubmissionStatusBadge from "./admin-submission-status-badge";

type AdminSubmissionPanelProps = {
    submission: AdminSubmission;
    accept: ReturnType<typeof useAdminSubmissions>["accept"];
    decline: ReturnType<typeof useAdminSubmissions>["decline"];
};

const AdminSubmissionPanel = ({ submission, accept, decline }: AdminSubmissionPanelProps) => {
    const ids = { name: useId(), aliases: useId(), category: useId() };
    const [values, setValues] = useState(() => submissionFormValues(submission));
    const actions = useSubmissionPanelActions(submission, { accept, decline });
    const reviewable = submission.status === "PENDING";
    const field = (key: keyof typeof values) => ({
        id: ids[key],
        value: values[key],
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
            setValues({ ...values, [key]: event.target.value }),
    });

    return (
        <section
            aria-label={`Modérer ${submission.name}`}
            className={cn(adminPanelClassName, "flex flex-col gap-3 p-5")}
        >
            <div className="flex items-start justify-between gap-2">
                <h2 className="font-grotesque text-xl font-bold">{submission.name}</h2>
                <AdminSubmissionStatusBadge status={submission.status} />
            </div>
            <p className={adminLabelClassName}>
                Proposé le {submissionDateLabel(submission.createdAt)}
            </p>
            {/* biome-ignore lint/a11y/useMediaCaption: extrait sonore sans transcription */}
            <audio controls preload="none" src={apiUrl(submission.audioUrl)} className="w-full" />
            {submission.source && (
                <a
                    href={submission.source}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="break-all text-sm underline"
                >
                    Lien d'origine
                </a>
            )}
            {submission.reviewComment && (
                <p className="text-sm">Motif : {submission.reviewComment}</p>
            )}
            {reviewable && (
                <>
                    <Label htmlFor={ids.name} className={adminLabelClassName}>
                        Nom
                    </Label>
                    <Input {...field("name")} required />
                    <Label htmlFor={ids.aliases} className={adminLabelClassName}>
                        Alias
                    </Label>
                    <Input {...field("aliases")} placeholder="Séparés par des virgules" />
                    <Label htmlFor={ids.category} className={adminLabelClassName}>
                        Catégorie
                    </Label>
                    <Input {...field("category")} />
                    <Button
                        type="button"
                        disabled={actions.busy || !values.name.trim()}
                        onClick={() => actions.accept(submissionAcceptance(submission, values))}
                    >
                        {actions.accepting ? "Analyse en cours..." : "Accepter"}
                    </Button>
                    <AdminSubmissionDecision disabled={actions.busy} onDecide={actions.decline} />
                </>
            )}
            {actions.errorMessage && (
                <p role="alert" className="text-sm text-red-600">
                    {actions.errorMessage}
                </p>
            )}
        </section>
    );
};

export default AdminSubmissionPanel;
