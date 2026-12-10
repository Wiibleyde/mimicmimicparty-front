import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { vi } from "vitest";
import AdminSubmissionsPage from "@/components/custom/admin/submissions/admin-submissions-page";
import type { AdminSubmission } from "@/lib/api/admin-submissions";

export const submission = (id: string, name: string, createdAt: string): AdminSubmission => ({
    id,
    authorId: "author",
    name,
    category: "animaux",
    source: null,
    status: "PENDING",
    reviewerId: null,
    reviewedAt: null,
    reviewComment: null,
    soundId: null,
    createdAt,
    audioUrl: `/admin/submissions/${id}/audio`,
});

export const SUBMISSIONS = [
    submission("1", "Chèvre", "2026-12-01T10:00:00.000Z"),
    submission("2", "Klaxon", "2026-12-02T10:00:00.000Z"),
];

export type Call = { method: string; url: string; init?: RequestInit; body: unknown };

type Override = (call: Call) => Promise<Response> | undefined;

export const mockSubmissionsApi = (calls: Call[] = [], override: Override = () => undefined) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const method = init?.method ?? "GET";
        const url = String(input);
        const call = { method, url, init, body: init?.body ? JSON.parse(String(init.body)) : null };
        calls.push(call);
        const overridden = override(call);
        if (overridden) return overridden;
        if (url.endsWith("/audio")) return new Response(new Blob(["audio"]));
        if (method === "POST") return Response.json(SUBMISSIONS[0]);
        return Response.json({
            items: SUBMISSIONS,
            total: SUBMISSIONS.length,
            page: 1,
            pageSize: 20,
        });
    });

export const renderSubmissionsPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminSubmissionsPage />
        </QueryClientProvider>,
    );
