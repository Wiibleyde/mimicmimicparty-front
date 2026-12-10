import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminSound } from "@/lib/api/admin-sounds";
import AdminSoundsPage from "./admin-sounds-page";

const sound = (id: string, name: string, active: boolean): AdminSound => ({
    id,
    name,
    aliases: [`${name}!`],
    category: "animaux",
    durationMs: 3200,
    featuresVersion: 1,
    active,
    packs: [{ id: "p1", name: "Bureau" }],
    playbackUrl: `/sounds/${id}/playback.mp3`,
});

const SOUNDS = [sound("1", "Chèvre", true), sound("2", "Klaxon", false)];

const PACKS = { packs: [{ id: "p1", name: "Bureau", published: true }] };

const soundsPage = (items: AdminSound[], page = 1, total = items.length) => ({
    items,
    total,
    page,
    pageSize: 20,
    categories: ["animaux"],
});

const mockApi = (
    patches: unknown[] = [],
    requests: string[] = [],
    override: (url: string, method?: string) => Promise<Response> | undefined = () => undefined,
) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const url = String(input);
        requests.push(`${init?.method ?? "GET"} ${url}`);
        const overridden = override(url, init?.method);
        if (overridden) return overridden;
        if (init?.method === "PATCH") {
            patches.push(JSON.parse(String(init.body)));
            return Response.json(SOUNDS[0]);
        }
        if (init?.method === "POST") return Response.json(SOUNDS[0]);
        if (url.includes("/features")) {
            return Response.json({ error: { code: "SOUND_NOT_FOUND" } }, { status: 404 });
        }
        if (url.includes("/admin/packs")) return Response.json(PACKS);
        if (url.includes("active=false")) return Response.json(soundsPage([SOUNDS[1]]));
        if (url.includes("page=2")) return Response.json(soundsPage([SOUNDS[1]], 2, 21));
        return Response.json(soundsPage(SOUNDS, 1, 21));
    });

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AdminSoundsPage />
        </QueryClientProvider>,
    );

describe("AdminSoundsPage", () => {
    afterEach(() => vi.restoreAllMocks());

    it("liste les sons, leur pack, et filtre les désactivés côté serveur", async () => {
        const requests: string[] = [];
        mockApi([], requests);
        renderPage();
        expect(await screen.findByText("Chèvre")).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: "Désactivés" }));
        expect(await screen.findByText("Klaxon")).toBeTruthy();
        expect(screen.queryByText("Chèvre")).toBeNull();
        expect(requests.some((request) => request.includes("active=false"))).toBe(true);
    });

    it("filtre par pack et par catégorie", async () => {
        const requests: string[] = [];
        mockApi([], requests);
        renderPage();
        await screen.findByText("Chèvre");
        await userEvent.selectOptions(await screen.findByLabelText("Pack"), "p1");
        await userEvent.selectOptions(screen.getByLabelText("Catégorie"), "animaux");
        await waitFor(() =>
            expect(
                requests.some(
                    (request) =>
                        request.includes("packId=p1") && request.includes("category=animaux"),
                ),
            ).toBe(true),
        );
    });

    it("change de page", async () => {
        const requests: string[] = [];
        mockApi([], requests);
        renderPage();
        await screen.findByText("Chèvre");
        await userEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(await screen.findByText("Page 2 / 2")).toBeTruthy();
        expect(requests.some((request) => request.includes("page=2"))).toBe(true);
    });

    it("régénère les features du son sélectionné", async () => {
        const requests: string[] = [];
        mockApi([], requests);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Régénérer les features" }));
        await waitFor(() =>
            expect(requests).toContain(
                "POST http://localhost:3000/admin/sounds/1/features/regenerate",
            ),
        );
    });

    it("envoie seulement les champs modifiés à l'enregistrement", async () => {
        const patches: unknown[] = [];
        mockApi(patches);
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        const name = screen.getByLabelText("Nom");
        await userEvent.clear(name);
        await userEvent.type(name, "Bouc");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() => expect(patches).toEqual([{ name: "Bouc" }]));
    });

    it("ouvre le formulaire d'ajout, envoi bloqué sans fichier", async () => {
        mockApi();
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "+ Ajouter un son" }));
        expect(screen.getByRole("heading", { name: "Ajouter un son" })).toBeTruthy();
        const submit = screen.getByRole("button", { name: "Ajouter le son" });
        expect((submit as HTMLButtonElement).disabled).toBe(true);
    });

    it("revient à la dernière page quand la page demandée est vide", async () => {
        const requests: string[] = [];
        mockApi([], requests, (url) =>
            url.includes("page=2")
                ? Promise.resolve(Response.json({ ...soundsPage([], 2, 20), page: 2 }))
                : undefined,
        );
        renderPage();
        await screen.findByText("Chèvre");
        await userEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(await screen.findByText("Page 1 / 2")).toBeTruthy();
        expect(requests.filter((request) => request.includes("page=1")).length).toBeGreaterThan(1);
    });

    it("ne montre pas la régénération d'un son sur un autre son", async () => {
        mockApi([], [], (url, method) =>
            method === "POST" && url.includes("/sounds/1/")
                ? new Promise<Response>(() => undefined)
                : undefined,
        );
        renderPage();
        await userEvent.click(await screen.findByRole("button", { name: "Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Régénérer les features" }));
        expect(await screen.findByRole("button", { name: "Analyse en cours..." })).toBeTruthy();
        await userEvent.click(screen.getByRole("button", { name: "Klaxon" }));
        const regenerate = await screen.findByRole("button", { name: "Régénérer les features" });
        expect((regenerate as HTMLButtonElement).disabled).toBe(false);
    });
});
