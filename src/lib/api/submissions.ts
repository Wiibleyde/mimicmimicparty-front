import { requestAdmin } from "./admin-request";
import type { SubmissionStatus } from "./admin-submissions";

export type MySubmission = {
    id: string;
    name: string;
    category: string | null;
    source: string | null;
    status: SubmissionStatus;
    reviewComment: string | null;
    reviewedAt: string | null;
    soundId: string | null;
    createdAt: string;
};

export type MySubmissionPage = {
    items: MySubmission[];
    total: number;
    page: number;
    pageSize: number;
};

export type SubmissionUpload = {
    file: File;
    name: string;
    category: string;
    source: string;
};

export const listMySubmissions = (page: number) =>
    requestAdmin<MySubmissionPage>(`/me/submissions?page=${page}`);

export function submitSound({ file, name, category, source }: SubmissionUpload) {
    const form = new FormData();
    form.append("file", file);
    form.append("name", name);
    if (category) form.append("category", category);
    if (source) form.append("source", source);
    return requestAdmin<MySubmission>("/submissions", { method: "POST", body: form });
}
