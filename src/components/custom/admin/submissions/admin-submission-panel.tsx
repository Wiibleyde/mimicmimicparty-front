import { useState } from "react";
import AdminAudio from "@/components/custom/admin/admin-audio";
import AdminErrorText from "@/components/custom/admin/admin-error-text";
import {
    adminFormPanelClassName,
    adminLabelClassName,
} from "@/components/custom/admin/admin-styles";
import SubmissionStatusBadge from "@/components/custom/submissions/submission-status-badge";
import TextField from "@/components/custom/text-field";
import { Button } from "@/components/ui/button";
import { useSubmissionPanelActions } from "@/hooks/admin/use-submission-panel-actions";
import {
    submissionAcceptance,
    submissionDateLabel,
    submissionFormValues,
} from "@/lib/admin/submission-form";
import {
    type AdminSubmission,
    SUBMISSION_AUDIO_UNAVAILABLE_MESSAGE,
} from "@/lib/api/admin-submissions";
import { sourceHref } from "@/lib/submissions/source-link";
import {
    SUBMISSION_CATEGORY_MAX_LENGTH,
    SUBMISSION_NAME_MAX_LENGTH,
} from "@/lib/submissions/submission-limits";
import AdminSubmissionDecision from "./admin-submission-decision";

type AdminSubmissionPanelProps = {
    submission: AdminSubmission;
    decidable: boolean;
};

const AdminSubmissionPanel = ({ submission, decidable }: AdminSubmissionPanelProps) => {
    const [values, setValues] = useState(() => submissionFormValues(submission));
    const actions = useSubmissionPanelActions(submission.id);
    const field = (key: keyof typeof values) => ({
        value: values[key],
        onChange: (value: string) => setValues({ ...values, [key]: value }),
    });

    return (
        <section aria-label={`Modérer ${submission.name}`} className={adminFormPanelClassName}>
            <div className="flex items-start justify-between gap-2">
                <h2 className="font-grotesque text-xl font-bold">{submission.name}</h2>
                <SubmissionStatusBadge status={submission.status} />
            </div>
            <p className={adminLabelClassName}>
                Proposé le {submissionDateLabel(submission.createdAt)}
            </p>
            <AdminAudio
                audioUrl={submission.audioUrl}
                label="Proposition"
                loadingLabel="Chargement de l'audio..."
                unavailableMessage={SUBMISSION_AUDIO_UNAVAILABLE_MESSAGE}
            />
            {submission.source &&
                (sourceHref(submission.source) ? (
                    <a
                        href={sourceHref(submission.source) ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-sm underline"
                    >
                        Lien d'origine
                    </a>
                ) : (
                    <p className="break-all text-sm">Origine : {submission.source}</p>
                ))}
            {submission.reviewComment && (
                <p className="text-sm">Motif : {submission.reviewComment}</p>
            )}
            {decidable && submission.status === "PENDING" && (
                <>
                    <TextField
                        labelClassName={adminLabelClassName}
                        label="Nom"
                        {...field("name")}
                        maxLength={SUBMISSION_NAME_MAX_LENGTH}
                        required
                    />
                    <TextField
                        labelClassName={adminLabelClassName}
                        label="Alias"
                        {...field("aliases")}
                        placeholder="Séparés par des virgules"
                    />
                    <TextField
                        labelClassName={adminLabelClassName}
                        label="Catégorie"
                        {...field("category")}
                        maxLength={SUBMISSION_CATEGORY_MAX_LENGTH}
                    />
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
            {actions.errorMessage && <AdminErrorText message={actions.errorMessage} />}
        </section>
    );
};

export default AdminSubmissionPanel;
