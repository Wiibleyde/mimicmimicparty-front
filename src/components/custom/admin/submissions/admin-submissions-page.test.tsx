import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminSubmission } from "@/lib/api/admin-submissions";
import AdminSubmissionsPage from "./admin-submissions-page";

const submission = (id: string, name: string, createdAt: string): AdminSubmission => ({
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

const SUBMISSIONS = [
    submission("1", "Chèvre", "2026-12-01T10:00:00.000Z"),
    submission("2", "Klaxon", "2026-12-02T10:00:00.000Z"),
];

const page = (items: AdminSubmission[]) => ({
    items,
    total: items.length,
    page: 1,
    pageSize: 20,
});

type Call = { method: string; url: string; body: unknown };

const mockApi = (calls: Call[] = [], failure?: Response) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const method = init?.method ?? "GET";
        const url = String(input);
        calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : null });
        if (method === "POST") return failure ?? Response.json(SUBMISSIONS[0]);
        return Response.json(page(SUBMISSIONS));
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminSubmissionsPage />
        </QueryClientProvider>,
    );

const rowNames = () =>
    screen
        .getAllByRole("button", { pressed: false })
        .map((button) => button.textContent)
        .filter((text) => text === "Chèvre" || text === "Klaxon");

describe("AdminSubmissionsPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("demande les propositions en attente par défaut, les plus anciennes d'abord", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await screen.findByText("Chèvre");
        expect(calls[0].url).toContain("status=PENDING");
        expect(rowNames()).toEqual(["Chèvre", "Klaxon"]);
        await userEvent.click(screen.getByRole("button", { name: "Plus anciennes d'abord" }));
        expect(rowNames()).toEqual(["Klaxon", "Chèvre"]);
    });

    it("filtre par statut côté serveur, toutes les propositions sans statut", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await screen.findByText("Chèvre");
        await userEvent.click(screen.getByRole("button", { name: "Refusées" }));
        await waitFor(() =>
            expect(calls.some((c) => c.url.includes("status=REJECTED"))).toBe(true),
        );
        await userEvent.click(screen.getByRole("button", { name: "Toutes" }));
        await waitFor(() => expect(calls.some((c) => !c.url.includes("status="))).toBe(true));
    });

    it("affiche le lecteur audio de la proposition sélectionnée", async () => {
        mockApi();
        const { container } = renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const audio = container.querySelector("audio");
        expect(audio?.getAttribute("src")).toBe("http://localhost:3000/admin/submissions/1/audio");
    });

    it("accepte avec les seules corrections de l'éditeur", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const name = screen.getByLabelText("Nom");
        await userEvent.clear(name);
        await userEvent.type(name, "Bouc");
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        await waitFor(() =>
            expect(calls).toContainEqual({
                method: "POST",
                url: "http://localhost:3000/admin/submissions/1/accept",
                body: { name: "Bouc" },
            }),
        );
    });

    it("refuse avec un motif obligatoire", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const refuse = screen.getByRole("button", { name: "Refuser" });
        expect((refuse as HTMLButtonElement).disabled).toBe(true);
        await userEvent.type(screen.getByLabelText("Motif ou modification demandée"), "Trop fort");
        await userEvent.click(refuse);
        await waitFor(() =>
            expect(calls).toContainEqual({
                method: "POST",
                url: "http://localhost:3000/admin/submissions/1/decline",
                body: { status: "REJECTED", comment: "Trop fort" },
            }),
        );
    });

    it("demande une modification avec un commentaire", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Klaxon" }));
        await userEvent.type(screen.getByLabelText("Motif ou modification demandée"), "Couper");
        await userEvent.click(screen.getByRole("button", { name: "Demander une modification" }));
        await waitFor(() =>
            expect(calls).toContainEqual({
                method: "POST",
                url: "http://localhost:3000/admin/submissions/2/decline",
                body: { status: "NEEDS_CHANGES", comment: "Couper" },
            }),
        );
    });

    it("affiche l'erreur du back", async () => {
        mockApi(
            [],
            Response.json(
                { error: { code: "NAME_TAKEN", message: "Un son porte déjà ce nom" } },
                { status: 409 },
            ),
        );
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Accepter" }));
        expect((await screen.findByRole("alert")).textContent).toBe("Un son porte déjà ce nom");
    });
});
