import { requestAdmin } from "./admin-request";
import { apiUrl } from "./url";

export type SubmissionStatus = "PENDING" | "NEEDS_CHANGES" | "ACCEPTED" | "REJECTED";

export type AdminSubmission = {
    id: string;
    authorId: string;
    name: string;
    category: string | null;
    source: string | null;
    status: SubmissionStatus;
    reviewerId: string | null;
    reviewedAt: string | null;
    reviewComment: string | null;
    soundId: string | null;
    createdAt: string;
    audioUrl: string;
};

export type SubmissionPage = {
    items: AdminSubmission[];
    total: number;
    page: number;
    pageSize: number;
};

export type SubmissionQuery = { page: number; status?: SubmissionStatus };

export type SubmissionAcceptance = {
    name?: string;
    category?: string | null;
    aliases?: string[];
};

export type SubmissionDecision = {
    status: "REJECTED" | "NEEDS_CHANGES";
    comment: string;
};

const postJson = (body: unknown): RequestInit => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

export function listAdminSubmissions({ page, status }: SubmissionQuery) {
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.set("status", status);
    return requestAdmin<SubmissionPage>(`/admin/submissions?${params}`);
}

export const acceptAdminSubmission = (id: string, acceptance: SubmissionAcceptance) =>
    requestAdmin<AdminSubmission>(`/admin/submissions/${id}/accept`, postJson(acceptance));

export const declineAdminSubmission = (id: string, decision: SubmissionDecision) =>
    requestAdmin<AdminSubmission>(`/admin/submissions/${id}/decline`, postJson(decision));

export async function fetchSubmissionAudio(audioUrl: string): Promise<Blob> {
    let response: Response;
    try {
        response = await fetch(apiUrl(audioUrl), { credentials: "include" });
    } catch {
        throw new Error("Impossible de joindre le serveur.");
    }
    if (!response.ok) throw new Error("Audio indisponible.");
    return response.blob();
}
