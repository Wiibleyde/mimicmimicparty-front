import { parseAliases } from "@/lib/admin/sound-form";
import type { AdminSubmission, SubmissionAcceptance } from "@/lib/api/admin-submissions";

export type SubmissionFormValues = {
    name: string;
    aliases: string;
    category: string;
};

export const submissionFormValues = (submission: AdminSubmission): SubmissionFormValues => ({
    name: submission.name,
    aliases: "",
    category: submission.category ?? "",
});

export function submissionAcceptance(
    submission: AdminSubmission,
    values: SubmissionFormValues,
): SubmissionAcceptance {
    const acceptance: SubmissionAcceptance = {};
    const name = values.name.trim();
    const aliases = parseAliases(values.aliases);
    const category = values.category.trim() || null;
    if (name !== submission.name) acceptance.name = name;
    if (aliases.length > 0) acceptance.aliases = aliases;
    if (category !== submission.category) acceptance.category = category;
    return acceptance;
}

export const SUBMISSION_COMMENT_MAX_LENGTH = 500;
export const SUBMISSION_NAME_MAX_LENGTH = 60;
export const SUBMISSION_CATEGORY_MAX_LENGTH = 40;

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export const submissionDateLabel = (iso: string) => DATE_FORMAT.format(new Date(iso));
