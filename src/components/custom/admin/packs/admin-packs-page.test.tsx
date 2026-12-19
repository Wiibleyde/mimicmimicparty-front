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

const failure = (code: string, status: number) =>
    Response.json({ error: { code, message: code } }, { status });

const mockApi = (
    calls: Call[],
    override: (method: string, url: string) => Response | Promise<Response> | undefined = () =>
        undefined,
    pack: AdminPack = PACK,
) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const url = String(input);
        const method = init?.method ?? "GET";
        calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : null });
        const overridden = override(method, url);
        if (overridden) return overridden;
        if (method === "PUT" || method === "PATCH" || method === "POST") {
            return Response.json(pack, { status: method === "POST" ? 201 : 200 });
        }
        if (url.includes("/admin/sounds")) {
            return Response.json({
                items: SOUNDS,
                total: 3,
                page: 1,
                pageSize: 100,
                categories: [],
            });
        }
        return Response.json({ packs: [pack] });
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

    it("dépublie avant de vider un pack publié", async () => {
        const calls: Call[] = [];
        mockApi(calls, () => undefined, { ...PACK, published: true });
        renderPage();
        await openEditor();
        await userEvent.click(await screen.findByRole("button", { name: "Retirer Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Retirer Klaxon" }));
        await userEvent.click(screen.getByRole("button", { name: /dépublier/ }));
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
        const writes = calls.filter((call) => call.method === "PATCH" || call.method === "PUT");
        expect(writes.map((call) => call.method)).toEqual(["PATCH", "PUT"]);
    });

    it("envoie les sons avant de publier", async () => {
        const calls: Call[] = [];
        mockApi(calls);
        renderPage();
        await openEditor();
        await userEvent.click(await screen.findByRole("button", { name: "Ajouter Sirène" }));
        await userEvent.click(screen.getByRole("button", { name: /publier/ }));
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        await waitFor(() => expect(calls.some((call) => call.method === "PATCH")).toBe(true));
        const writes = calls.filter((call) => call.method === "PATCH" || call.method === "PUT");
        expect(writes.map((call) => call.method)).toEqual(["PUT", "PATCH"]);
    });

    it("affiche l'erreur du back quand un pack publié serait vide", async () => {
        mockApi([], (method) => (method === "PUT" ? failure("PACK_EMPTY", 422) : undefined));
        renderPage();
        await openEditor();
        await userEvent.click(await screen.findByRole("button", { name: "Retirer Chèvre" }));
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        expect((await screen.findByRole("alert")).textContent).toBe("PACK_EMPTY");
    });

    it("affiche l'erreur d'un nom déjà pris après un enregistrement partiel", async () => {
        const calls: Call[] = [];
        mockApi(calls, (method) =>
            method === "PATCH" ? failure("PACK_NAME_TAKEN", 409) : undefined,
        );
        renderPage();
        await openEditor();
        await userEvent.click(await screen.findByRole("button", { name: "Ajouter Sirène" }));
        await userEvent.clear(screen.getByLabelText("Nom"));
        await userEvent.type(screen.getByLabelText("Nom"), "Cuisine");
        await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
        expect((await screen.findByRole("alert")).textContent).toBe("PACK_NAME_TAKEN");
        expect(calls.some((call) => call.method === "PUT")).toBe(true);
        expect(screen.getByRole("button", { name: "Enregistrer" })).toHaveProperty(
            "disabled",
            false,
        );
    });

    it("affiche l'erreur du nom déjà pris à la création", async () => {
        mockApi([], (method) => (method === "POST" ? failure("PACK_NAME_TAKEN", 409) : undefined));
        renderPage();
        await userEvent.type(await screen.findByLabelText("Nouveau pack"), "Bureau");
        await userEvent.click(screen.getByRole("button", { name: "Créer" }));
        expect((await screen.findByRole("alert")).textContent).toBe("PACK_NAME_TAKEN");
    });

    it("refuse un nom d'espaces et limite sa longueur", async () => {
        mockApi([]);
        renderPage();
        const input = await screen.findByLabelText("Nouveau pack");
        expect(input.getAttribute("maxlength")).toBe("60");
        await userEvent.type(input, "   ");
        expect(screen.getByRole("button", { name: "Créer" })).toHaveProperty("disabled", true);
    });

    it("n'annonce pas de son inconnu pendant le chargement du catalogue", async () => {
        mockApi([], (_method, url) =>
            url.includes("/admin/sounds") ? new Promise<Response>(() => undefined) : undefined,
        );
        renderPage();
        await openEditor();
        expect(screen.queryByText("Son inconnu")).toBeNull();
        expect(screen.queryByText("Aucun son trouvé.")).toBeNull();
        expect(screen.queryByText("Non visible en boutique")).toBeNull();
    });

    it("signale un pack non publié comme non visible en boutique", async () => {
        mockApi([]);
        renderPage();
        await openEditor();
        expect(await screen.findByText("Non visible en boutique")).toBeTruthy();
        expect(screen.getByText("2 sons actifs")).toBeTruthy();
    });
});
