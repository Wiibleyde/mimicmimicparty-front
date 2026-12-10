import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminReport } from "@/lib/api/admin-reports";
import AdminReportsPage from "./admin-reports-page";

const report = (id: string, overrides: Partial<AdminReport> = {}): AdminReport => ({
    id,
    reporterNickname: `Joueur ${id}`,
    targetType: "PLAYER",
    reportedUserId: "u1",
    reportedNickname: "Bob",
    soundId: null,
    roomCode: "ABCD",
    roundId: "r1",
    reason: "OFFENSIVE_AUDIO",
    comment: null,
    createdAt: `2026-12-10T10:00:0${id}.000Z`,
    audioUrl: null,
    ...overrides,
});

const REPORTS = [
    report("1", { reportedUserId: "u2", reportedNickname: "Alice", comment: "Insultes" }),
    report("2", { audioUrl: "/admin/reports/2/audio" }),
    report("3"),
];

const mockApi = (requests: string[]) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
        const url = String(input);
        requests.push(url);
        if (url.includes("/audio")) return new Response(new Blob(["mp3"]));
        return Response.json({ items: REPORTS, total: 3, page: 1, pageSize: 100 });
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminReportsPage />
        </QueryClientProvider>,
    );

describe("AdminReportsPage", () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => "blob:report-audio");
    });
    afterEach(() => vi.restoreAllMocks());

    it("liste les signalements ouverts, le plus signalé en premier", async () => {
        const requests: string[] = [];
        mockApi(requests);
        renderPage();
        const targets = await screen.findAllByRole("button", { pressed: false });
        expect(targets.map((target) => target.textContent)).toEqual(["Bob", "Alice"]);
        expect(requests[0]).toContain("status=OPEN");
    });

    it("affiche le contexte et charge l'imitation du groupe sélectionné", async () => {
        const requests: string[] = [];
        mockApi(requests);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Bob" }));
        expect(screen.getByText("Joueur 2")).toBeTruthy();
        expect(screen.getByText("Joueur 3")).toBeTruthy();
        expect(await screen.findByLabelText("Imitation signalée")).toBeTruthy();
        expect(requests.some((url) => url.endsWith("/admin/reports/2/audio"))).toBe(true);
    });

    it("signale l'absence d'imitation conservée", async () => {
        mockApi([]);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Alice" }));
        expect(screen.getByText("Insultes")).toBeTruthy();
        expect(screen.getByText("Aucune imitation conservée.")).toBeTruthy();
    });
});
