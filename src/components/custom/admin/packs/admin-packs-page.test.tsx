import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminPack } from "@/lib/api/admin-packs";
import type { AdminSound } from "@/lib/api/admin-sounds";
import AdminPacksPage from "./admin-packs-page";

const sound = (id: string, name: string): AdminSound => ({
    id,
    name,
    aliases: [],
    category: null,
    durationMs: 1000,
    featuresVersion: 1,
    active: true,
    packs: [],
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

const PACK: AdminPack = {
    id: "p1",
    name: "Bureau",
    accessType: "FREE",
    published: false,
    soundIds: ["1", "2"],
    activeSoundCount: 2,
};

const SOUNDS = [sound("1", "Chèvre"), sound("2", "Klaxon"), sound("3", "Sirène")];

type Call = { method: string; url: string; body: unknown };

const mockApi = (calls: Call[]) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const url = String(input);
        const method = init?.method ?? "GET";
        calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : null });
        if (method === "PUT" || method === "PATCH") return Response.json(PACK);
        if (url.includes("/admin/sounds")) {
            return Response.json({
                items: SOUNDS,
                total: 3,
                page: 1,
                pageSize: 100,
                categories: [],
            });
        }
        return Response.json({ packs: [PACK] });
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminPacksPage />
        </QueryClientProvider>,
    );

const openEditor = async () => {
    await userEvent.click(await screen.findByRole("button", { name: /Bureau/ }));
    await screen.findByRole("form", { name: "Modifier le pack Bureau" });
};

describe("AdminPacksPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("liste les packs et ouvre l'éditeur avec l'aperçu boutique", async () => {
        mockApi([]);
        renderPage();
        await openEditor();
        expect(screen.getByRole("region", { name: "Aperçu boutique" })).toBeTruthy();
        expect(await screen.findByText("Chèvre")).toBeTruthy();
    });

    it("réordonne, ajoute un son et envoie la liste complète", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await openEditor();
        await userEvent.click(await screen.findByRole("button", { name: "Descendre Chèvre" }));
        await userEvent.click(await screen.findByRole("button", { name: "Ajouter Sirène" }));
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() =>
            expect(calls.find((call) => call.method === "PUT")?.body).toEqual({
                soundIds: ["2", "1", "3"],
            }),
        );
    });

    it("n'envoie que les champs modifiés du pack", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await openEditor();
        await userEvent.click(screen.getByRole("button", { name: "Boutique" }));
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() =>
            expect(calls.find((call) => call.method === "PATCH")?.body).toEqual({
                accessType: "SHOP",
            }),
        );
        expect(calls.some((call) => call.method === "PUT")).toBe(false);
    });

    it("crée un pack par son nom", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await userEvent.type(await screen.findByLabelText("Nouveau pack"), "Cuisine");
        await userEvent.click(screen.getByRole("button", { name: "Créer" }));
        await waitFor(() =>
            expect(calls.find((call) => call.method === "POST")?.body).toEqual({
                name: "Cuisine",
                accessType: "FREE",
            }),
        );
    });
});
